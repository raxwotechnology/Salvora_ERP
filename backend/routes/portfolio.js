import { createHash } from "node:crypto";
import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { ApiError, isObjectId, parseBody } from "../lib/api.js";
import { cleanupImage, cloudinaryStatus, imageContentType, uploadImage } from "../lib/cloudinary.js";
import { connectDb, hasDb } from "../lib/db.js";
import { logActivity } from "../lib/activity.js";
import { parseVideoUrl } from "../lib/media-utils.js";
import { toCategoryDTO } from "../lib/dto.js";
import { Category } from "../models/Category.js";
import { PortfolioItem } from "../models/PortfolioItem.js";
import { PortfolioContent } from "../models/PortfolioContent.js";

const MAX_BYTES = 2 * 1024 * 1024;

const IMAGE_KINDS = ["client", "logo", "gallery", "screen", "website"];
const visibleItems = { status: { $ne: "draft" } };

function imageStorage() {
  return cloudinaryStatus();
}

function isCloudinaryUrl(url) {
  if (typeof url !== "string") return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname === "res.cloudinary.com" && parsed.pathname.includes("/upload/");
  } catch {
    return false;
  }
}

function isCloudinaryVideoUrl(url) {
  if (typeof url !== "string") return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:" && parsed.hostname === "res.cloudinary.com" && parsed.pathname.includes("/video/upload/");
  } catch {
    return false;
  }
}

function parseFeatureVideoInput(input) {
  const raw = String(input ?? "").trim();
  if (!raw) return null;
  const parsed = parseVideoUrl(raw);
  if (parsed) {
    return {
      videoSource: parsed.source,
      youtube: parsed.source === "youtube" ? parsed.externalId : "",
      videoUrl: parsed.source === "youtube" ? `https://www.youtube.com/watch?v=${parsed.externalId}` : `https://vimeo.com/${parsed.externalId}`,
      externalId: parsed.externalId,
    };
  }
  if (isCloudinaryVideoUrl(raw)) {
    return { videoSource: "cloudinary", youtube: "", videoUrl: raw, externalId: "" };
  }
  return null;
}

function inferGalleryTypeFromCategory(cat) {
  const hay = `${cat?.slug ?? ""} ${cat?.name ?? ""}`.toLowerCase();
  return hay.includes("salon") || hay.includes("shop") ? "shop" : "system";
}

const toDTO = (d, opts = {}) => {
  const hasCloudinary = isCloudinaryUrl(d.image?.url);
  const hasPending = isCloudinaryUrl(d.pendingImage?.url);
  const catId = d.categoryId ? String(d.categoryId) : "";
  const cat = catId && opts.categoryMap ? opts.categoryMap.get(catId) : null;
  return {
    status: d.status ?? "published",
    storage: hasCloudinary ? "cloudinary" : undefined,
    id: String(d._id),
    kind: d.kind,
    title: d.title,
    altText: d.altText ?? "",
    name: d.name,
    shop: d.shop,
    text: d.text,
    rating: d.rating,
    galleryType: d.galleryType ?? (cat ? inferGalleryTypeFromCategory(cat) : undefined),
    categoryId: catId,
    categoryName: cat?.name ?? "",
    device: d.device,
    youtube: d.youtube,
    videoUrl: d.videoUrl ?? (d.youtube ? `https://www.youtube.com/watch?v=${d.youtube}` : ""),
    videoSource: d.videoSource ?? (d.youtube ? "youtube" : undefined),
    steps: d.steps ?? [],
    displayOrder: d.displayOrder ?? 0,
    imageUrl: hasCloudinary ? d.image.url : "",
    imagePublicId: hasCloudinary ? (d.image?.publicId ?? "") : "",
    ...(opts.admin
      ? {
          pendingImageUrl: hasPending ? d.pendingImage.url : "",
          pendingImagePublicId: hasPending ? (d.pendingImage?.publicId ?? "") : "",
          hasPendingReplacement: hasPending,
        }
      : {}),
  };
};

// ---- public: what the home page shows
export const publicRouter = Router();

async function readPortfolio(admin = false) {
  await connectDb();
  const [docs, stored, cats] = await Promise.all([
    PortfolioItem.find(admin ? {} : visibleItems).select("-image.data").sort({ displayOrder: 1, createdAt: 1 }).lean(),
    PortfolioContent.findOne({ key: "main" }).lean(),
    Category.find().sort({ displayOrder: 1 }).lean(),
  ]);
  const categoryMap = new Map(cats.map((c) => [String(c._id), c]));
  const visibleCats = admin ? cats : cats.filter((c) => c.isVisible !== false);
  const filteredDocs = admin
    ? docs
    : docs.filter((doc) => {
        if (doc.kind !== "gallery" || !doc.categoryId) return true;
        const linked = categoryMap.get(String(doc.categoryId));
        return !linked || linked.isVisible !== false;
      });
  return {
    items: filteredDocs.map((doc) => toDTO(doc, { admin, categoryMap })),
    content: stored?.sections ?? {},
    categories: visibleCats.map(toCategoryDTO),
    ...(admin ? { imageStorage: imageStorage() } : {}),
  };
}

publicRouter.get("/portfolio", async (req, res) => {
  res.set("Cache-Control", "no-store");
  if (!hasDb()) return res.json({ items: [], content: {} });
  try {
    res.json(await readPortfolio());
  } catch (err) {
    console.error("[portfolio]", err.message);
    res.json({ items: [], content: {} });
  }
});

const router = Router();
router.get("/", async (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json(await readPortfolio(true));
});

const uploader = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_BYTES, files: 1 } }).single("file");
const receive = (req, res, next) =>
  uploader(req, res, (err) => {
    if (!err) return next();
    next(err instanceof multer.MulterError ? new ApiError(400, err.code === "LIMIT_FILE_SIZE" ? "Image must be 2 MB or smaller" : err.message) : err);
  });
const receiveIfMultipart = (req, res, next) =>
  req.is("multipart/form-data") ? receive(req, res, next) : next();

const s = (max) => z.string().trim().min(1, "Fill in every field").max(max);
const status = z.enum(["draft", "published"]);
const imageStatus = status.default("draft");
const yt = z.string().trim().refine((v) => parseVideoUrl(v)?.source === "youtube", "Use a YouTube link");
const featureVideoLink = z
  .string()
  .trim()
  .refine((v) => Boolean(parseFeatureVideoInput(v)), "Use a valid YouTube, Vimeo, or Cloudinary video URL");
const schema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("client"), name: s(80), status: imageStatus }),
  z.object({ kind: z.literal("logo"), name: s(80), status: imageStatus }),
  z.object({
    kind: z.literal("gallery"),
    title: s(80),
    altText: z.string().trim().max(160).optional(),
    galleryType: z.enum(["system", "shop"]).optional(),
    categoryId: z.string().trim().optional(),
    status: imageStatus,
  }),
  z.object({
    kind: z.literal("website"),
    title: s(80),
    altText: z.string().trim().max(160).optional(),
    shop: s(80),
    status: imageStatus,
  }),
  z.object({ kind: z.literal("testimonial"), name: s(80), shop: s(80), rating: z.coerce.number().int().min(1).max(5), text: s(400), status: status.default("published") }),
  z.object({
    kind: z.literal("video"),
    title: s(100),
    text: z.string().trim().max(400).optional(),
    youtube: featureVideoLink,
    steps: z.string().max(800).optional(),
    status: status.default("published"),
  }),
  z.object({ kind: z.literal("voice"), name: s(80), shop: s(80), youtube: featureVideoLink, status: status.default("published") }),
  z.object({ kind: z.literal("screen"), title: s(60), device: z.enum(["pc", "tab", "mobile"]), status: imageStatus }),
]);

router.post("/", receive, async (req, res) => {
  const body = parseBody(req, schema);
  const doc = { ...body };
  const needsImage = IMAGE_KINDS.includes(body.kind);
  const contentType = needsImage && req.file && imageContentType(req.file.buffer);
  if (needsImage && !contentType) throw new ApiError(400, "Choose a JPG, PNG or WebP image");
  const storage = imageStorage();
  if (needsImage && storage !== "cloudinary") {
    throw new ApiError(503, "Cloudinary must be configured on the server before uploading images.");
  }
  if (body.kind === "gallery" && body.status === "published" && !(body.altText ?? "").trim()) {
    throw new ApiError(400, "Add alt text before publishing a gallery image");
  }
  if (body.kind === "video" || body.kind === "voice") {
    const parsedVideo = parseFeatureVideoInput(body.youtube);
    doc.videoSource = parsedVideo.videoSource;
    doc.videoUrl = parsedVideo.videoUrl;
    doc.youtube = parsedVideo.youtube;
    if (body.kind === "video") {
      doc.text = (body.text ?? "").trim();
      doc.steps = (body.steps ?? "").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 6);
    }
  } else if (body.youtube) {
    doc.youtube = parseVideoUrl(body.youtube).externalId;
  }

  await connectDb();
  let categoryMap = new Map();
  if (body.kind === "gallery") {
    const allCats = await Category.find().lean();
    categoryMap = new Map(allCats.map((c) => [String(c._id), c]));
    if (body.categoryId) {
      if (!isObjectId(body.categoryId) || !categoryMap.has(body.categoryId)) {
        throw new ApiError(400, "Choose an existing category");
      }
      const chosen = categoryMap.get(body.categoryId);
      doc.categoryId = chosen._id;
      doc.galleryType = body.galleryType ?? inferGalleryTypeFromCategory(chosen);
    } else {
      doc.galleryType = body.galleryType ?? "system";
      const match = allCats.find((c) => inferGalleryTypeFromCategory(c) === doc.galleryType);
      if (match) doc.categoryId = match._id;
      else delete doc.categoryId;
    }
  }
  const last = await PortfolioItem.findOne().sort({ displayOrder: -1 }).select("displayOrder").lean();
  doc.displayOrder = (last?.displayOrder ?? -1) + 1;
  if (needsImage) {
    doc.image = await uploadImage(req.file.buffer, req.file.originalname);
  }

  const replacement = body.kind === "logo" ? { kind: "logo" }
    : body.kind === "screen" ? { kind: "screen", title: body.title, device: body.device }
    : null;
  let saved;
  let cleanupPublicIds = [];
  let activityAction = "portfolio-created";
  try {
    if (replacement) {
      const existing = await PortfolioItem.findOne(replacement)
        .select("_id status image pendingImage displayOrder")
        .lean();
      if (existing && existing.status !== "draft" && body.status === "draft") {
        // Keep the published image live; stage the draft replacement in pendingImage until explicit Publish.
        saved = await PortfolioItem.findByIdAndUpdate(
          existing._id,
          { $set: { pendingImage: doc.image, ...(body.name ? { name: body.name } : {}) } },
          { new: true, runValidators: true },
        ).select("-image.data").lean();
        if (existing.pendingImage?.publicId && existing.pendingImage.publicId !== doc.image.publicId) {
          cleanupPublicIds.push(existing.pendingImage.publicId);
        }
        activityAction = "portfolio-draft-replacement-saved";
      } else {
        const id = existing?._id ?? createHash("sha256").update(JSON.stringify(replacement)).digest("hex").slice(0, 24);
        const updateDoc = {
          $set: { ...doc, status: body.status },
          $unset: { pendingImage: "" },
        };
        if (existing) delete updateDoc.$set.displayOrder;
        saved = await PortfolioItem.findOneAndUpdate(
          { _id: id },
          updateDoc,
          { upsert: true, new: true, runValidators: true },
        ).select("-image.data").lean();
        if (existing?.image?.publicId && existing.image.publicId !== doc.image.publicId) {
          cleanupPublicIds.push(existing.image.publicId);
        }
        if (existing?.pendingImage?.publicId && existing.pendingImage.publicId !== doc.image.publicId) {
          cleanupPublicIds.push(existing.pendingImage.publicId);
        }
      }
    } else {
      saved = (await PortfolioItem.create(doc)).toObject();
    }
  } catch (error) {
    await cleanupImage(doc.image?.publicId);
    throw error;
  }
  let cleanupFailed = false;
  for (const pid of cleanupPublicIds) {
    if (!(await cleanupImage(pid))) cleanupFailed = true;
  }
  await logActivity(req.admin.email, activityAction, "portfolio", String(saved._id), `${body.kind}: ${body.title ?? body.name}`);
  res.status(201).json({ item: toDTO(saved, { admin: true, categoryMap }), cleanupFailed });
});

// ---- editable text sections (prices, plans, stats, ...). Shapes are checked so a bad save cannot break the page.
const str = z.string().max(600);
const tuple3 = z.tuple([str, str, str]);
const num = z.number().min(0).max(100000000).nullable();
export const SECTIONS = {
  brand: z.object({ name: str, tagline: str, company: str, whatsapp: str, email: str, phone: str, address: str }),
  hero: z.object({
    headline: str,
    sub: str,
    builtForLabel: str.optional(),
    rotateWords: z.array(str).max(10).optional(),
    primaryCtaLabel: str.optional(),
    primaryCtaHref: str.optional(),
    secondaryCtaLabel: str.optional(),
    secondaryCtaHref: str.optional(),
    highlights: z.array(str).max(6).optional(),
  }),
  booking: z.object({
    heading: str,
    steps: z.array(tuple3).max(6),
    kicker: str,
    title: str,
    badge: str,
    servicesTitle: str,
    services: z.array(z.object({ name: str, category: str, duration: str })).max(12),
    branch: str,
    selectedService: str,
    duration: str,
    timeLabel: str,
    time: str,
    statusBadge: str,
    bookingType: str,
    paymentNote: str,
  }),
  stats: z.array(tuple3).max(8),
  services: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(80),
        name: z.string().trim().min(1, "Each service must have a name").max(120),
        category: z.string().trim().min(1, "Each service must have a category").max(80),
        duration: z.string().trim().max(60).optional().default(""),
        price: z.string().trim().max(60).optional().default(""),
        description: z.string().trim().max(400).optional().default(""),
        visible: z.boolean().optional().default(true),
      }),
    )
    .max(24),
  plans: z
    .array(
      z.object({
        id: z.string().trim().min(1, "Each plan must have an id").max(80),
        emoji: z.string().trim().min(1).max(60).default("scissors"),
        name: z.string().trim().min(1, "Each plan must have a name").max(120),
        price: z
          .number({
            invalid_type_error: "Price must be a valid number",
          })
          .finite("Price must be a valid number")
          .min(0, "Price must be 0 or greater")
          .max(100000000, "Price is too large")
          .nullable(),
        currency: z.string().trim().min(1, "Each plan must have a currency").max(20),
        billingPeriod: z.string().trim().min(1, "Each plan must have a billing period").max(60),
        description: z.string().trim().min(1, "Each plan must have a description").max(600),
        for: str.optional(),
        lkr: num.optional(),
        usd: num.optional(),
        features: z
          .array(z.string().trim().min(1).max(200))
          .min(1, "Each plan must include at least one feature")
          .max(20),
        popular: z.boolean().optional(),
        visible: z.boolean().optional().default(true),
      }),
    )
    .length(4, "Exactly four pricing plans are required before saving"),
  compare: z.array(z.array(z.union([str, z.boolean()])).min(2).max(8)).max(40),
  why: z.array(tuple3).max(12),
  stack: z.array(z.object({ group: str, items: z.array(z.tuple([str, str])).max(16) })).max(8),
  about: z.object({
    about: z.string().max(2000),
    values: z.array(tuple3).max(6),
    websites: z
      .array(
        z.object({
          id: str.optional(),
          name: str,
          url: str,
          visible: z.boolean().optional().default(true),
        }),
      )
      .max(6),
  }),
  roles: z
    .array(
      z.object({
        id: str, emoji: str, name: str, intro: str,
        modules: z.array(z.object({ emoji: str, title: str, shot: str, desc: str, subtopics: z.array(str).max(10), steps: z.array(str).max(8) })).max(12),
      }),
    )
    .max(10),
};
const sectionOf = (req) => {
  if (!Object.hasOwn(SECTIONS, req.params.section)) throw new ApiError(404, "Unknown section");
  return req.params.section;
};

router.put("/content/:section", async (req, res) => {
  const name = sectionOf(req);
  const data = SECTIONS[name].parse(req.body?.data);
  await connectDb();
  await PortfolioContent.updateOne({ key: "main" }, { $set: { [`sections.${name}`]: data } }, { upsert: true });
  await logActivity(
    req.admin.email,
    name === "plans" ? "pricing-updated" : "portfolio-content-saved",
    "portfolio",
    name,
    name === "plans" ? "Updated 4 pricing plans" : name,
  );
  res.json({ ok: true });
});

// Back to the built-in default for that section.
router.delete("/content/:section", async (req, res) => {
  const name = sectionOf(req);
  await connectDb();
  await PortfolioContent.updateOne({ key: "main" }, { $unset: { [`sections.${name}`]: "" } });
  await logActivity(req.admin.email, "portfolio-content-reset", "portfolio", name, name);
  res.json({ ok: true });
});

async function handleReorder(req, res) {
  const { ids } = parseBody(
    req,
    z.object({
      ids: z.array(z.string().refine(isObjectId, "Invalid item id")).min(1).max(200),
    }),
  );
  await connectDb();
  await PortfolioItem.bulkWrite(
    ids.map((id, displayOrder) => ({
      updateOne: { filter: { _id: id }, update: { $set: { displayOrder } } },
    })),
  );
  await logActivity(req.admin.email, "portfolio-reordered", "portfolio", "order", `${ids.length} items`);
  res.json({ ok: true });
}

router.put("/reorder", handleReorder);
router.patch("/reorder", handleReorder);

router.patch("/:id", receiveIfMultipart, async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) throw new ApiError(404, "Not found");
  const rawBody = { ...req.body };
  for (const key of ["label", "status", "galleryType", "categoryId", "shop", "title", "altText", "name", "text", "youtube", "steps"]) {
    if (rawBody[key] === "") delete rawBody[key];
  }
  const changes = parseBody(
    { body: rawBody },
    z.object({
      status: status.optional(),
      discardPending: z.union([z.boolean(), z.literal("true")]).optional(),
      label: s(100).optional(),
      title: s(100).optional(),
      altText: z.string().trim().max(160).optional(),
      name: s(80).optional(),
      shop: s(80).optional(),
      text: z.string().trim().max(400).optional(),
      rating: z.coerce.number().int().min(1).max(5).optional(),
      galleryType: z.enum(["system", "shop"]).optional(),
      categoryId: z.string().trim().nullable().optional(),
      youtube: z.string().trim().max(400).optional(),
      steps: z.union([z.string().max(800), z.array(z.string().trim().max(200)).max(6)]).optional(),
    }),
  );
  if (Object.keys(changes).length === 0 && !req.file) {
    throw new ApiError(400, "Choose a change to save");
  }
  await connectDb();
  const original = await PortfolioItem.findById(id).select("kind status altText image pendingImage categoryId galleryType").lean();
  if (!original) throw new ApiError(404, "Item not found");

  const isImageKind = IMAGE_KINDS.includes(original.kind);
  const isSlotKind = original.kind === "screen" || original.kind === "logo";
  if (changes.label && original.kind === "screen") throw new ApiError(400, "Screenshots use the name of their assigned screen");

  if (original.kind === "gallery" && changes.status === "published" && original.status === "draft") {
    const effectiveAlt = (changes.altText ?? original.altText ?? "").trim();
    if (!effectiveAlt) {
      throw new ApiError(400, "Add alt text before publishing this gallery image");
    }
  }

  const fields = {};
  const unsetFields = {};
  const cleanupPublicIds = [];
  let categoryMap = new Map();

  if (original.kind === "gallery") {
    const allCats = await Category.find().lean();
    categoryMap = new Map(allCats.map((c) => [String(c._id), c]));
    if (changes.categoryId !== undefined) {
      if (changes.categoryId === null) {
        fields.categoryId = null;
      } else {
        if (!isObjectId(changes.categoryId) || !categoryMap.has(changes.categoryId)) {
          throw new ApiError(400, "Choose an existing category");
        }
        const chosen = categoryMap.get(changes.categoryId);
        fields.categoryId = chosen._id;
        if (!changes.galleryType) fields.galleryType = inferGalleryTypeFromCategory(chosen);
      }
    }
    if (changes.galleryType) fields.galleryType = changes.galleryType;
  }

  if (isImageKind) {
    if (changes.label) fields[original.kind === "gallery" || original.kind === "website" ? "title" : "name"] = changes.label;
    if (changes.altText !== undefined) fields.altText = changes.altText;
    if (changes.shop && original.kind === "website") fields.shop = changes.shop;
  } else if (original.kind === "video") {
    if (changes.title || changes.label) fields.title = changes.title ?? changes.label;
    if (changes.text !== undefined) fields.text = changes.text;
    if (changes.youtube) {
      const parsedVideo = parseFeatureVideoInput(changes.youtube);
      if (!parsedVideo) throw new ApiError(400, "Use a valid YouTube, Vimeo, or Cloudinary video URL");
      fields.videoSource = parsedVideo.videoSource;
      fields.videoUrl = parsedVideo.videoUrl;
      fields.youtube = parsedVideo.youtube;
    }
    if (changes.steps !== undefined) {
      fields.steps = Array.isArray(changes.steps)
        ? changes.steps.map((x) => x.trim()).filter(Boolean).slice(0, 6)
        : changes.steps.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 6);
    }
  } else {
    if (changes.name || changes.label) fields.name = changes.name ?? changes.label;
    if (changes.shop) fields.shop = changes.shop;
    if (changes.text !== undefined) fields.text = changes.text;
    if (changes.rating !== undefined) fields.rating = changes.rating;
    if (changes.youtube) {
      const parsedVideo = parseFeatureVideoInput(changes.youtube);
      if (!parsedVideo) throw new ApiError(400, "Use a valid YouTube, Vimeo, or Cloudinary video URL");
      fields.videoSource = parsedVideo.videoSource;
      fields.videoUrl = parsedVideo.videoUrl;
      fields.youtube = parsedVideo.youtube;
    }
  }

  let uploaded = null;
  let stagedAsDraft = false;
  let promotedPending = false;

  if (req.file) {
    if (!isImageKind) throw new ApiError(400, "This item does not accept image uploads");
    if (!imageContentType(req.file.buffer)) throw new ApiError(400, "Choose a JPG, PNG or WebP image");
    if (imageStorage() !== "cloudinary") {
      throw new ApiError(503, "Cloudinary must be configured on the server before uploading images.");
    }
    uploaded = await uploadImage(req.file.buffer, req.file.originalname);
    if (isSlotKind && original.status !== "draft" && changes.status === "draft") {
      // Save draft replacement separately without touching the live published image.
      fields.pendingImage = uploaded;
      stagedAsDraft = true;
      if (original.pendingImage?.publicId && original.pendingImage.publicId !== uploaded.publicId) {
        cleanupPublicIds.push(original.pendingImage.publicId);
      }
    } else {
      fields.image = uploaded;
      unsetFields.pendingImage = "";
      if (changes.status) fields.status = changes.status;
      if (original.image?.publicId && original.image.publicId !== uploaded.publicId) {
        cleanupPublicIds.push(original.image.publicId);
      }
      if (original.pendingImage?.publicId && original.pendingImage.publicId !== uploaded.publicId) {
        cleanupPublicIds.push(original.pendingImage.publicId);
      }
    }
  } else if (changes.discardPending) {
    unsetFields.pendingImage = "";
    if (original.pendingImage?.publicId) cleanupPublicIds.push(original.pendingImage.publicId);
  } else if (changes.status === "published" && original.pendingImage?.url) {
    // Explicit Publish promotes the pending draft replacement to the live public image.
    fields.image = original.pendingImage;
    fields.status = "published";
    unsetFields.pendingImage = "";
    promotedPending = true;
    if (original.image?.publicId && original.image.publicId !== original.pendingImage.publicId) {
      cleanupPublicIds.push(original.image.publicId);
    }
  } else if (changes.status) {
    fields.status = changes.status;
  }

  const updateOp = {};
  if (Object.keys(fields).length > 0) updateOp.$set = fields;
  if (Object.keys(unsetFields).length > 0) updateOp.$unset = unsetFields;

  let doc;
  try {
    doc = await PortfolioItem.findByIdAndUpdate(id, updateOp, { new: true, runValidators: true })
      .select("-image.data").lean();
  } catch (error) {
    await cleanupImage(uploaded?.publicId);
    throw error;
  }
  if (!doc) {
    await cleanupImage(uploaded?.publicId);
    throw new ApiError(404, "Item not found");
  }

  let cleanupFailed = false;
  for (const pid of cleanupPublicIds) {
    if (!(await cleanupImage(pid))) cleanupFailed = true;
  }
  const action = stagedAsDraft
    ? "portfolio-draft-replacement-saved"
    : promotedPending
      ? "portfolio-published"
      : uploaded
        ? "portfolio-image-replaced"
        : changes.discardPending
          ? "portfolio-draft-discarded"
          : changes.status === "published"
            ? "portfolio-published"
            : changes.status === "draft"
              ? "portfolio-unpublished"
              : "portfolio-item-updated";
  const detail = stagedAsDraft
    ? "Draft replacement saved"
    : promotedPending
      ? "Pending replacement published"
      : uploaded
        ? "Image replaced"
        : changes.discardPending
          ? "Draft replacement discarded"
          : (changes.status ?? "Item updated");
  await logActivity(req.admin.email, action, "portfolio", id, detail);
  res.json({ item: toDTO(doc, { admin: true, categoryMap }), cleanupFailed });
});

router.delete("/:id", async (req, res) => {
  if (!isObjectId(req.params.id)) throw new ApiError(404, "Not found");
  await connectDb();
  const doc = await PortfolioItem.findByIdAndDelete(req.params.id)
    .select("kind title name image.publicId pendingImage.publicId")
    .lean();
  if (!doc) throw new ApiError(404, "Not found");
  let cleanupFailed = false;
  if (doc.image?.publicId && !(await cleanupImage(doc.image.publicId))) cleanupFailed = true;
  if (doc.pendingImage?.publicId && !(await cleanupImage(doc.pendingImage.publicId))) cleanupFailed = true;
  await logActivity(req.admin.email, "portfolio-deleted", "portfolio", req.params.id, `${doc.kind}: ${doc.title ?? doc.name}`);
  res.json({ ok: true, cleanupFailed });
});

export default router;

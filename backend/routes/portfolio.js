import { createHash } from "node:crypto";
import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { ApiError, isObjectId, parseBody } from "../lib/api.js";
import { cleanupImage, cloudinaryStatus, imageContentType, uploadImage } from "../lib/cloudinary.js";
import { connectDb, hasDb } from "../lib/db.js";
import { logActivity } from "../lib/activity.js";
import { parseVideoUrl } from "../lib/media-utils.js";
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

const toDTO = (d) => {
  const hasCloudinary = isCloudinaryUrl(d.image?.url);
  return {
    status: d.status ?? "published",
    storage: hasCloudinary ? "cloudinary" : undefined,
    id: String(d._id),
    kind: d.kind,
    title: d.title,
    name: d.name,
    shop: d.shop,
    text: d.text,
    rating: d.rating,
    galleryType: d.galleryType,
    device: d.device,
    youtube: d.youtube,
    videoUrl: d.videoUrl ?? (d.youtube ? `https://www.youtube.com/watch?v=${d.youtube}` : ""),
    videoSource: d.videoSource ?? (d.youtube ? "youtube" : undefined),
    steps: d.steps ?? [],
    displayOrder: d.displayOrder ?? 0,
    imageUrl: hasCloudinary ? d.image.url : "",
    imagePublicId: hasCloudinary ? (d.image?.publicId ?? "") : "",
  };
};

// ---- public: what the home page shows
export const publicRouter = Router();

async function readPortfolio(admin = false) {
  await connectDb();
  const [docs, stored] = await Promise.all([
    PortfolioItem.find(admin ? {} : visibleItems).select("-image.data").sort({ displayOrder: 1, createdAt: 1 }).lean(),
    PortfolioContent.findOne({ key: "main" }).lean(),
  ]);
  return { items: docs.map((doc) => toDTO(doc)), content: stored?.sections ?? {}, ...(admin ? { imageStorage: imageStorage() } : {}) };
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
  z.object({ kind: z.literal("gallery"), title: s(80), galleryType: z.enum(["system", "shop"]), status: imageStatus }),
  z.object({ kind: z.literal("website"), title: s(80), shop: s(80), status: imageStatus }),
  z.object({ kind: z.literal("testimonial"), name: s(80), shop: s(80), rating: z.coerce.number().int().min(1).max(5), text: s(400), status: status.default("published") }),
  z.object({
    kind: z.literal("video"),
    title: s(100),
    text: z.string().trim().max(400).optional(),
    youtube: featureVideoLink,
    steps: z.string().max(800).optional(),
    status: status.default("published"),
  }),
  z.object({ kind: z.literal("voice"), name: s(80), shop: s(80), youtube: yt, status: status.default("published") }),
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
  if (body.kind === "video") {
    const parsedVideo = parseFeatureVideoInput(body.youtube);
    doc.videoSource = parsedVideo.videoSource;
    doc.videoUrl = parsedVideo.videoUrl;
    doc.youtube = parsedVideo.youtube;
    doc.text = (body.text ?? "").trim();
    doc.steps = (body.steps ?? "").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 6);
  } else if (body.youtube) {
    doc.youtube = parseVideoUrl(body.youtube).externalId;
  }

  await connectDb();
  const last = await PortfolioItem.findOne().sort({ displayOrder: -1 }).select("displayOrder").lean();
  doc.displayOrder = (last?.displayOrder ?? -1) + 1;
  if (needsImage) {
    doc.image = await uploadImage(req.file.buffer, req.file.originalname);
  }

  const replacement = body.kind === "logo" ? { kind: "logo" }
    : body.kind === "screen" ? { kind: "screen", title: body.title, device: body.device }
    : null;
  let saved;
  let previous;
  try {
    if (replacement) {
      const existing = await PortfolioItem.findOne(replacement).select("_id").lean();
      const id = existing?._id ?? createHash("sha256").update(JSON.stringify(replacement)).digest("hex").slice(0, 24);
      const { status: initialStatus, ...fields } = doc;
      previous = await PortfolioItem.findOneAndUpdate(
        { _id: id },
        { $set: fields, $setOnInsert: { status: initialStatus } },
        { upsert: true, runValidators: true },
      ).select("image.publicId status").lean();
      saved = { ...doc, _id: id, status: previous ? previous.status ?? "published" : initialStatus };
    } else {
      saved = (await PortfolioItem.create(doc)).toObject();
    }
  } catch (error) {
    await cleanupImage(doc.image?.publicId);
    throw error;
  }
  const cleanupFailed = !(await cleanupImage(previous?.image?.publicId));
  await logActivity(req.admin.email, "portfolio-created", "portfolio", String(saved._id), `${body.kind}: ${body.title ?? body.name}`);
  res.status(201).json({ item: toDTO(saved), cleanupFailed });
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
  for (const key of ["label", "status", "galleryType", "shop", "title", "name", "text", "youtube", "steps"]) {
    if (rawBody[key] === "") delete rawBody[key];
  }
  const changes = parseBody(
    { body: rawBody },
    z.object({
      status: status.optional(),
      label: s(100).optional(),
      title: s(100).optional(),
      name: s(80).optional(),
      shop: s(80).optional(),
      text: z.string().trim().max(400).optional(),
      rating: z.coerce.number().int().min(1).max(5).optional(),
      galleryType: z.enum(["system", "shop"]).optional(),
      youtube: z.string().trim().max(400).optional(),
      steps: z.union([z.string().max(800), z.array(z.string().trim().max(200)).max(6)]).optional(),
    }),
  );
  if (Object.keys(changes).length === 0 && !req.file) {
    throw new ApiError(400, "Choose a change to save");
  }
  await connectDb();
  const original = await PortfolioItem.findById(id).select("kind image.publicId").lean();
  if (!original) throw new ApiError(404, "Item not found");

  const isImageKind = IMAGE_KINDS.includes(original.kind);
  if (changes.label && original.kind === "screen") throw new ApiError(400, "Screenshots use the name of their assigned screen");

  const fields = {};
  if (changes.status) fields.status = changes.status;

  if (isImageKind) {
    if (changes.label) fields[original.kind === "gallery" || original.kind === "website" ? "title" : "name"] = changes.label;
    if (changes.galleryType && original.kind === "gallery") fields.galleryType = changes.galleryType;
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
      const parsedYt = parseVideoUrl(changes.youtube);
      if (!parsedYt || parsedYt.source !== "youtube") throw new ApiError(400, "Use a YouTube link");
      fields.youtube = parsedYt.externalId;
    }
  }

  let uploaded = null;
  if (req.file) {
    if (!isImageKind) throw new ApiError(400, "This item does not accept image uploads");
    if (!imageContentType(req.file.buffer)) throw new ApiError(400, "Choose a JPG, PNG or WebP image");
    if (imageStorage() !== "cloudinary") {
      throw new ApiError(503, "Cloudinary must be configured on the server before uploading images.");
    }
    uploaded = await uploadImage(req.file.buffer, req.file.originalname);
    fields.image = uploaded;
  }

  let doc;
  try {
    doc = await PortfolioItem.findByIdAndUpdate(id, { $set: fields }, { new: true, runValidators: true })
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
  if (uploaded && original.image?.publicId && original.image.publicId !== uploaded.publicId) {
    cleanupFailed = !(await cleanupImage(original.image.publicId));
  }
  const action = uploaded
    ? "portfolio-image-replaced"
    : changes.status === "published"
      ? "portfolio-published"
      : changes.status === "draft"
        ? "portfolio-unpublished"
        : "portfolio-item-updated";
  const detail = uploaded ? "Image replaced" : (changes.status ?? "Item updated");
  await logActivity(req.admin.email, action, "portfolio", id, detail);
  res.json({ item: toDTO(doc), cleanupFailed });
});

router.delete("/:id", async (req, res) => {
  if (!isObjectId(req.params.id)) throw new ApiError(404, "Not found");
  await connectDb();
  const doc = await PortfolioItem.findByIdAndDelete(req.params.id).select("kind title name image.publicId").lean();
  if (!doc) throw new ApiError(404, "Not found");
  const cleanupFailed = !(await cleanupImage(doc.image?.publicId));
  await logActivity(req.admin.email, "portfolio-deleted", "portfolio", req.params.id, `${doc.kind}: ${doc.title ?? doc.name}`);
  res.json({ ok: true, cleanupFailed });
});

export default router;

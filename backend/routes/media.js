import { readFile } from "node:fs/promises";
import { cleanupImage, uploadImage } from "../lib/cloudinary.js";
import { Router } from "express";
import { ApiError, isObjectId, parseBody } from "../lib/api.js";
import { connectDb } from "../lib/db.js";
import { toMediaDTO } from "../lib/dto.js";
import { mediaCreateSchema, mediaUpdateSchema, reorderSchema } from "../lib/validators.js";
import { logActivity } from "../lib/activity.js";
import { categoryNameMap, listCategories, listMedia } from "../lib/admin-data.js";
import { fileKind, receiveFile, removeUpload } from "../lib/storage.js";
import { MAX_IMAGE_BYTES } from "../lib/constants.js";
import { parseVideoUrl, youtubeThumb } from "../lib/media-utils.js";
import { Category } from "../models/Category.js";
import { Media } from "../models/Media.js";

const router = Router();

router.get("/", async (req, res) => {
  const [media, categories] = await Promise.all([listMedia(), listCategories()]);
  res.json({ media, categories });
});

async function vimeoThumbnail(url) {
  try {
    const res = await fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(url)}`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return "";
    const data = await res.json();
    return data.thumbnail_url?.startsWith("https://") ? data.thumbnail_url : "";
  } catch {
    return "";
  }
}

router.post("/", async (req, res) => {
  const body = parseBody(req, mediaCreateSchema);
  await connectDb();

  if (body.categoryId) {
    if (!isObjectId(body.categoryId) || !(await Category.exists({ _id: body.categoryId }))) {
      throw new ApiError(400, "Choose an existing category");
    }
  }

  const last = await Media.findOne().sort({ displayOrder: -1 }).select("displayOrder").lean();
  const displayOrder = (last?.displayOrder ?? -1) + 1;

  const parsed = parseVideoUrl(body.url);
  if (!parsed) throw new ApiError(400, "Only YouTube and Vimeo links are supported");
  const thumbnailUrl =
    body.thumbnailUrl ||
    (parsed.source === "youtube" ? youtubeThumb(parsed.externalId) : await vimeoThumbnail(body.url));
  const doc = await Media.create({
    title: body.title,
    caption: body.caption,
    type: "video",
    source: parsed.source,
    url: body.url,
    externalId: parsed.externalId,
    thumbnailUrl,
    categoryId: body.categoryId,
    status: body.status,
    displayOrder,
  });

  await logActivity(req.admin.email, "media-created", "media", String(doc._id), `${doc.type}: ${doc.title}`);
  res.status(201).json({ media: toMediaDTO(doc.toObject(), await categoryNameMap()) });
});

// Upload a photo or video from the admin's computer (multipart, field "file"). Arrives as a draft.
router.post("/upload", receiveFile, async (req, res) => {
  const file = req.file;
  if (!file) throw new ApiError(400, "Choose a file to upload");
  const type = fileKind(file.filename);
  if (type === "image" && file.size > MAX_IMAGE_BYTES) {
    await removeUpload(file.filename);
    throw new ApiError(400, "Images can be up to 10 MB");
  }
  let image;
  let doc;
  try {
    await connectDb();
    const last = await Media.findOne().sort({ displayOrder: -1 }).select("displayOrder").lean();
    if (type === "image") image = await uploadImage(await readFile(file.path), file.originalname);
    const url = image?.url ?? `/uploads/${file.filename}`;
    doc = await Media.create({
      title: String(req.body.title || "").trim().slice(0, 120) || "Untitled",
      type,
      source: image ? "cloudinary" : "local",
      url,
      cloudPublicId: image?.publicId,
      fileName: image ? "" : file.filename,
      thumbnailUrl: image?.url ?? "",
      bytes: file.size,
      displayOrder: (last?.displayOrder ?? -1) + 1,
    });
  } catch (err) {
    await cleanupImage(image?.publicId);
    throw err;
  } finally {
    if (type === "image" || !doc) {
      await removeUpload(file.filename).catch((error) => console.error("[upload cleanup]", error.message));
    }
  }
  await logActivity(req.admin.email, "media-created", "media", String(doc._id), `${doc.type}: ${doc.title}`);
  res.status(201).json({ media: toMediaDTO(doc.toObject(), await categoryNameMap()) });
});

// Declared before "/:id" so "reorder" is not read as an id.
router.patch("/reorder", async (req, res) => {
  const { ids } = parseBody(req, reorderSchema);
  if (!ids.every(isObjectId)) throw new ApiError(400, "Invalid item id");
  await connectDb();
  await Media.bulkWrite(
    ids.map((id, index) => ({ updateOne: { filter: { _id: id }, update: { displayOrder: index } } })),
  );
  await logActivity(req.admin.email, "media-reordered", "media", "", `${ids.length} items`);
  res.json({ ok: true });
});

router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) throw new ApiError(404, "Media not found");
  const patch = parseBody(req, mediaUpdateSchema);
  await connectDb();

  const media = await Media.findById(id);
  if (!media) throw new ApiError(404, "Media not found");

  const nextStatus = patch.status ?? media.status;
  const nextAlt = patch.altText ?? media.altText;
  if (nextStatus === "published" && media.type === "image" && !nextAlt.trim()) {
    throw new ApiError(400, "Add alt text before publishing this image");
  }
  if (patch.categoryId !== undefined && patch.categoryId !== null) {
    if (!isObjectId(patch.categoryId) || !(await Category.exists({ _id: patch.categoryId }))) {
      throw new ApiError(400, "Choose an existing category");
    }
  }

  if (patch.title !== undefined) media.title = patch.title;
  if (patch.caption !== undefined) media.caption = patch.caption;
  if (patch.altText !== undefined) media.altText = patch.altText;
  if (patch.status !== undefined) media.status = patch.status;
  if (patch.categoryId !== undefined) media.categoryId = patch.categoryId || null;
  if (patch.thumbnailUrl !== undefined && media.type === "video" && patch.thumbnailUrl) {
    media.thumbnailUrl = patch.thumbnailUrl;
  }
  if (patch.isFeatured !== undefined) {
    if (patch.isFeatured) await Media.updateMany({ _id: { $ne: media._id } }, { isFeatured: false });
    media.isFeatured = patch.isFeatured;
  }
  await media.save();

  const action = patch.status && patch.status !== "draft" ? `media-${patch.status}` : "media-updated";
  await logActivity(req.admin.email, action, "media", id, media.title);
  res.json({ media: toMediaDTO(media.toObject(), await categoryNameMap()) });
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) throw new ApiError(404, "Media not found");
  await connectDb();
  const media = await Media.findById(id);
  if (!media) throw new ApiError(404, "Media not found");

  // Remove the stored file first. Two attempts; if both fail the record is still removed
  // (so it disappears from the site) and the leftover file is logged for manual cleanup.
  let cleanupFailed = false;
  if (media.source === "local" && media.fileName) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        await removeUpload(media.fileName);
        cleanupFailed = false;
        break;
      } catch {
        cleanupFailed = true;
      }
    }
  }

  await media.deleteOne();
  if (media.source === "cloudinary") cleanupFailed = !(await cleanupImage(media.cloudPublicId));
  await logActivity(
    req.admin.email,
    "media-deleted",
    "media",
    id,
    cleanupFailed ? `${media.title} (file not removed: ${media.fileName})` : media.title,
  );
  res.json({ ok: true, cleanupFailed });
});

export default router;

import { connectDb } from "./db.js";
import { Project } from "../models/Project.js";
import { Settings } from "../models/Settings.js";
import { Category } from "../models/Category.js";
import { Media } from "../models/Media.js";
import { ActivityLog } from "../models/ActivityLog.js";
import { toActivityDTO, toCategoryDTO, toMediaDTO, toProjectDTO, toSettingsDTO } from "./dto.js";
export async function listCategories() {
  await connectDb();
  const cats = await Category.find().sort({ displayOrder: 1 }).lean();
  return cats.map(toCategoryDTO);
}
export async function categoryNameMap() {
  await connectDb();
  const cats = await Category.find().lean();
  return new Map(cats.map((c) => [String(c._id), c.name]));
}
export async function listMedia() {
  await connectDb();
  const [cats, media] = await Promise.all([
    Category.find().lean(),
    Media.find().sort({ displayOrder: 1, createdAt: 1 }).lean(),
  ]);
  const names = new Map(cats.map((c) => [String(c._id), c.name]));
  return media.map((m) => toMediaDTO(m, names));
}
export async function getProjectForEdit() {
  await connectDb();
  return toProjectDTO(await Project.findOne({ slug: "salvora" }).lean());
}
export async function getSettingsForEdit() {
  await connectDb();
  return toSettingsDTO(await Settings.findOne({ key: "main" }).lean());
}
export async function listActivity(limit = 100) {
  await connectDb();
  const rows = await ActivityLog.find().sort({ createdAt: -1 }).limit(limit).lean();
  return rows.map(toActivityDTO);
}
export async function getStats() {
  await connectDb();
  const [published, drafts, hidden, videos, categories, missingAlt] = await Promise.all([
    Media.countDocuments({ status: "published" }),
    Media.countDocuments({ status: "draft" }),
    Media.countDocuments({ status: "hidden" }),
    Media.countDocuments({ type: "video" }),
    Category.countDocuments(),
    Media.countDocuments({ type: "image", $or: [{ altText: "" }, { altText: { $exists: false } }] }),
  ]);
  return { published, drafts, hidden, videos, categories, missingAlt };
}

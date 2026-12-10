import { connectDb, hasDb } from "./db.js";
import { Project } from "../models/Project.js";
import { Settings } from "../models/Settings.js";
import { Category } from "../models/Category.js";
import { Media } from "../models/Media.js";
import { toCategoryDTO, toMediaDTO, toProjectDTO, toSettingsDTO } from "./dto.js";
import { DEFAULT_CATEGORIES, DEFAULT_PROJECT, DEFAULT_SETTINGS } from "./defaults.js";
const fallback = {
  project: DEFAULT_PROJECT,
  settings: DEFAULT_SETTINGS,
  categories: DEFAULT_CATEGORIES,
  media: [],
  usingDefaults: true,
};
/**
 * Everything the public page needs. Only published media is returned unless includeDrafts is set
 * (used by the admin preview). Falls back to built-in sample content if the database is unavailable.
 */
export async function getPublicContent(opts = {}) {
  if (!hasDb()) return fallback;
  try {
    await connectDb();
    const [project, settings, categories, media] = await Promise.all([
      Project.findOne({ slug: "salvora" }).lean(),
      Settings.findOne({ key: "main" }).lean(),
      Category.find({ isVisible: true }).sort({ displayOrder: 1 }).lean(),
      Media.find({ status: opts.includeDrafts ? { $in: ["published", "draft"] } : "published" })
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean(),
    ]);
    const catDTOs = categories.map(toCategoryDTO);
    const names = new Map(catDTOs.map((c) => [c.id, c.name]));
    return {
      project: toProjectDTO(project),
      settings: toSettingsDTO(settings),
      categories: catDTOs.length ? catDTOs : project ? [] : DEFAULT_CATEGORIES,
      media: media.map((m) => toMediaDTO(m, names)),
      usingDefaults: !project,
    };
  } catch (err) {
    console.error("[content] falling back to defaults:", err);
    return fallback;
  }
}

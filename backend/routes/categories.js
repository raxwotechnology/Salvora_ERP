import { Router } from "express";
import { ApiError, isObjectId, parseBody } from "../lib/api.js";
import { connectDb } from "../lib/db.js";
import { toCategoryDTO } from "../lib/dto.js";
import { categoryCreateSchema, categoryUpdateSchema, reorderSchema } from "../lib/validators.js";
import { logActivity } from "../lib/activity.js";
import { listCategories } from "../lib/admin-data.js";
import { slugify } from "../lib/media-utils.js";
import { Category } from "../models/Category.js";
import { Media } from "../models/Media.js";
import { PortfolioItem } from "../models/PortfolioItem.js";

const router = Router();

router.get("/", async (req, res) => res.json({ categories: await listCategories() }));

router.post("/", async (req, res) => {
  const { name } = parseBody(req, categoryCreateSchema);
  await connectDb();

  const base = slugify(name);
  let slug = base;
  for (let n = 2; await Category.exists({ slug }); n++) slug = `${base}-${n}`;

  const last = await Category.findOne().sort({ displayOrder: -1 }).select("displayOrder").lean();
  const doc = await Category.create({ name, slug, displayOrder: (last?.displayOrder ?? -1) + 1 });
  await logActivity(req.admin.email, "category-created", "category", String(doc._id), name);
  res.status(201).json({ category: toCategoryDTO(doc.toObject()) });
});

// Declared before "/:id" so "reorder" is not read as an id.
router.patch("/reorder", async (req, res) => {
  const { ids } = parseBody(req, reorderSchema);
  if (!ids.every(isObjectId)) throw new ApiError(400, "Invalid category id");
  await connectDb();
  await Category.bulkWrite(
    ids.map((id, index) => ({ updateOne: { filter: { _id: id }, update: { displayOrder: index } } })),
  );
  await logActivity(req.admin.email, "category-reordered", "category");
  res.json({ ok: true });
});

router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) throw new ApiError(404, "Category not found");
  const patch = parseBody(req, categoryUpdateSchema);
  await connectDb();
  const cat = await Category.findById(id);
  if (!cat) throw new ApiError(404, "Category not found");
  if (patch.name !== undefined) cat.name = patch.name;
  if (patch.isVisible !== undefined) cat.isVisible = patch.isVisible;
  await cat.save();
  await logActivity(req.admin.email, "category-updated", "category", id, cat.name);
  res.json({ category: toCategoryDTO(cat.toObject()) });
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) throw new ApiError(404, "Category not found");
  await connectDb();
  const cat = await Category.findById(id);
  if (!cat) throw new ApiError(404, "Category not found");
  const [mediaUsed, portfolioUsed] = await Promise.all([
    Media.countDocuments({ categoryId: cat._id }),
    PortfolioItem.countDocuments({ categoryId: cat._id }),
  ]);
  const used = mediaUsed + portfolioUsed;
  if (used > 0) {
    throw new ApiError(
      409,
      `${used} item${used === 1 ? " uses" : "s use"} this category. Reassign them before deleting.`,
    );
  }
  await cat.deleteOne();
  await logActivity(req.admin.email, "category-deleted", "category", id, cat.name);
  res.json({ ok: true });
});

export default router;

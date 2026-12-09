import mongoose, { Schema } from "mongoose";
const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);
export const Category = mongoose.models.Category || mongoose.model("Category", CategorySchema);

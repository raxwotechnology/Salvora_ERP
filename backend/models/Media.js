import mongoose, { Schema } from "mongoose";
const MediaSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    caption: { type: String, default: "" },
    altText: { type: String, default: "" },
    type: { type: String, enum: ["image", "video"], required: true },
    source: { type: String, enum: ["local", "cloudinary", "youtube", "vimeo"], required: true },
    url: { type: String, required: true },
    externalId: { type: String, default: "" },
    cloudPublicId: String,
    fileName: { type: String, default: "" },
    thumbnailUrl: { type: String, default: "" },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", default: null },
    displayOrder: { type: Number, default: 0, index: true },
    isFeatured: { type: Boolean, default: false },
    status: { type: String, enum: ["draft", "published", "hidden"], default: "draft", index: true },
    bytes: { type: Number, default: 0 },
  },
  { timestamps: true },
);
export const Media = mongoose.models.Media || mongoose.model("Media", MediaSchema);

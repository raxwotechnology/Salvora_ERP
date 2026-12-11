import mongoose, { Schema } from "mongoose";
// Portfolio images can use Cloudinary URLs or bounded image data in MongoDB.
const PortfolioItemSchema = new Schema(
  {
    kind: { type: String, required: true, enum: ["client", "gallery", "testimonial", "video", "voice", "screen", "logo", "website"], index: true },
    title: String,
    altText: String,
    name: String,
    shop: String,
    text: String,
    rating: Number,
    device: { type: String, enum: ["pc", "tab", "mobile"] },
    galleryType: { type: String, enum: ["system", "shop"] },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", default: null, index: true },
    youtube: String,
    videoUrl: String,
    videoSource: { type: String, enum: ["youtube", "vimeo", "cloudinary"] },
    steps: [String],
    image: { url: String, publicId: String, data: Buffer, contentType: String },
    pendingImage: { url: String, publicId: String },
    status: { type: String, enum: ["draft", "published"] },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);
export const PortfolioItem =
  mongoose.models.PortfolioItem || mongoose.model("PortfolioItem", PortfolioItemSchema);

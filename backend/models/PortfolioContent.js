import mongoose, { Schema } from "mongoose";
// Admin-edited text, prices and lists for the home page, one entry per section; a missing section uses the built-in default.
const PortfolioContentSchema = new Schema(
  { key: { type: String, required: true, unique: true }, sections: { type: Schema.Types.Mixed, default: {} } },
  { timestamps: true, minimize: false },
);
export const PortfolioContent =
  mongoose.models.PortfolioContent || mongoose.model("PortfolioContent", PortfolioContentSchema);

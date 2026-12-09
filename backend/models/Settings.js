import mongoose, { Schema } from "mongoose";
const SettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "main" },
    ownerName: { type: String, default: "" },
    contactEmail: { type: String, default: "" },
    socialLinks: [{ _id: false, label: String, url: String }],
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
  },
  { timestamps: true },
);
export const Settings = mongoose.models.Settings || mongoose.model("Settings", SettingsSchema);

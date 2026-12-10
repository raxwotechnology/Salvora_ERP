// Creates the first admin account and the default content. Safe to run more than once.
// Usage: npm run seed
import nextEnv from "@next/env";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { Admin } from "../models/Admin.js";
import { Project } from "../models/Project.js";
import { Settings } from "../models/Settings.js";
import { Category } from "../models/Category.js";
import { DEFAULT_CATEGORY_NAMES, DEFAULT_PROJECT, DEFAULT_SETTINGS } from "../lib/defaults.js";
import { slugify } from "../lib/media-utils.js";
nextEnv.loadEnvConfig(process.cwd(), true);
async function main() {
  const uri = process.env.MONGODB_URI;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Admin";
  if (!uri) throw new Error("MONGODB_URI is missing. Fill in the project root .env.local first.");
  if (!email || !password) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required in the project root .env.local.");
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log(`Admin ${email} already exists. Leaving the password unchanged.`);
  } else {
    await Admin.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
    console.log(`Created admin ${email}.`);
  }
  if (!(await Project.exists({ slug: "salvora" }))) {
    await Project.create({ slug: "salvora", ...DEFAULT_PROJECT });
    console.log("Created the default Salvora project content.");
  }
  if (!(await Settings.exists({ key: "main" }))) {
    await Settings.create({ key: "main", ...DEFAULT_SETTINGS, contactEmail: email, ownerName: name });
    console.log("Created default site settings.");
  }
  if ((await Category.countDocuments()) === 0) {
    await Category.insertMany(
      DEFAULT_CATEGORY_NAMES.map((n, i) => ({ name: n, slug: slugify(n), displayOrder: i, isVisible: true })),
    );
    console.log("Created default gallery categories.");
  }
  await mongoose.disconnect();
  console.log("Done. Start the app with `npm run dev` and sign in at /admin/login.");
}
main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});

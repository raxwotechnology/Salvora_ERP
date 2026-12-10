import { Router } from "express";
import bcrypt from "bcryptjs";
import { ApiError, parseBody } from "../lib/api.js";
import { requireAdmin, setSessionCookie } from "../lib/auth.js";
import { connectDb } from "../lib/db.js";
import { signSession } from "../lib/jwt.js";
import { toProjectDTO, toSettingsDTO } from "../lib/dto.js";
import { passwordSchema, projectSchema, settingsSchema } from "../lib/validators.js";
import { logActivity } from "../lib/activity.js";
import { getProjectForEdit, getSettingsForEdit, getStats, listActivity } from "../lib/admin-data.js";
import { getPublicContent } from "../lib/content.js";
import { Admin } from "../models/Admin.js";
import { Project } from "../models/Project.js";
import { Settings } from "../models/Settings.js";
import categories from "./categories.js";
import media from "./media.js";
import portfolio from "./portfolio.js";
import bookings from "./bookings.js";

const router = Router();
router.use(requireAdmin); // every route below needs a signed-in admin

router.use("/categories", categories);
router.use("/media", media);
router.use("/portfolio", portfolio);
router.use("/bookings", bookings);

router.get("/dashboard", async (req, res) => {
  const [stats, activity] = await Promise.all([getStats(), listActivity(8)]);
  res.json({ stats, activity });
});

router.get("/activity-logs", async (req, res) => res.json({ activity: await listActivity(200) }));

// The public page including draft media, for the admin "Preview" screen.
router.get("/preview", async (req, res) => res.json(await getPublicContent({ includeDrafts: true })));

router.get("/projects/salvora", async (req, res) => res.json({ project: await getProjectForEdit() }));

router.patch("/projects/salvora", async (req, res) => {
  const data = parseBody(req, projectSchema);
  await connectDb();
  const saved = await Project.findOneAndUpdate(
    { slug: "salvora" },
    { $set: data, $setOnInsert: { slug: "salvora" } },
    { upsert: true, new: true, runValidators: true },
  ).lean();
  await logActivity(req.admin.email, "project-updated", "project", "salvora");
  res.json({ project: toProjectDTO(saved) });
});

router.get("/settings", async (req, res) => res.json({ settings: await getSettingsForEdit() }));

router.patch("/settings", async (req, res) => {
  const data = parseBody(req, settingsSchema);
  await connectDb();
  const saved = await Settings.findOneAndUpdate(
    { key: "main" },
    { $set: data, $setOnInsert: { key: "main" } },
    { upsert: true, new: true, runValidators: true },
  ).lean();
  await logActivity(req.admin.email, "settings-updated", "settings", "main");
  res.json({ settings: toSettingsDTO(saved) });
});

router.post("/password", async (req, res) => {
  const me = req.admin;
  const { currentPassword, newPassword } = parseBody(req, passwordSchema);
  await connectDb();
  const admin = await Admin.findById(me.id);
  if (!admin) throw new ApiError(401, "Please sign in again");
  if (!(await bcrypt.compare(currentPassword, admin.passwordHash))) {
    throw new ApiError(400, "Current password is incorrect");
  }
  if (currentPassword === newPassword) throw new ApiError(400, "Choose a password you have not used before");

  admin.passwordHash = await bcrypt.hash(newPassword, 12);
  admin.tokenVersion += 1; // signs out every other session
  await admin.save();
  await logActivity(me.email, "password-changed", "admin", me.id);

  setSessionCookie(res, await signSession({ sub: me.id, email: me.email, tv: admin.tokenVersion }));
  res.json({ ok: true });
});

export default router;

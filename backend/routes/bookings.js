import { Router } from "express";
import { z } from "zod";
import { ApiError, isObjectId, parseBody } from "../lib/api.js";
import { assertSameOrigin } from "../lib/auth.js";
import { connectDb } from "../lib/db.js";
import { logActivity } from "../lib/activity.js";
import { Booking } from "../models/Booking.js";

const opt = (max) => z.string().trim().max(max).optional().default("");
const reqStr = (max, msg = "Fill in every required field") => z.string().trim().min(1, msg).max(max);
const statusEnum = z.enum(["pending", "confirmed", "completed", "cancelled"]);

const publicCreateSchema = z.object({
  name: reqStr(80, "Enter your name"),
  shop: reqStr(80, "Enter your salon name"),
  phone: reqStr(24, "Enter a phone number"),
  email: z.string().trim().max(120).optional().default(""),
  service: opt(80),
  plan: opt(80),
  preferredDate: opt(40),
  preferredTime: opt(40),
  message: opt(1000),
});

const adminCreateSchema = publicCreateSchema.extend({
  status: statusEnum.optional().default("pending"),
  notes: opt(500),
});

const adminUpdateSchema = z
  .object({
    name: reqStr(80).optional(),
    shop: reqStr(80).optional(),
    phone: reqStr(24).optional(),
    email: z.string().trim().max(120).optional(),
    service: z.string().trim().max(80).optional(),
    plan: z.string().trim().max(80).optional(),
    preferredDate: z.string().trim().max(40).optional(),
    preferredTime: z.string().trim().max(40).optional(),
    message: z.string().trim().max(1000).optional(),
    status: statusEnum.optional(),
    notes: z.string().trim().max(500).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, "Choose a change to save");

const toBookingDTO = (b) => ({
  id: String(b._id),
  name: b.name,
  shop: b.shop,
  phone: b.phone,
  email: b.email ?? "",
  service: b.service ?? "",
  plan: b.plan ?? "",
  preferredDate: b.preferredDate ?? "",
  preferredTime: b.preferredTime ?? "",
  message: b.message ?? "",
  status: b.status ?? "pending",
  notes: b.notes ?? "",
  createdAt: b.createdAt ? new Date(b.createdAt).toISOString() : new Date().toISOString(),
  updatedAt: b.updatedAt ? new Date(b.updatedAt).toISOString() : new Date().toISOString(),
});

// ---- public endpoint for homepage "Book a free demo" form
export const publicRouter = Router();

publicRouter.post("/bookings", async (req, res) => {
  assertSameOrigin(req);
  const body = parseBody(req, publicCreateSchema);
  await connectDb();
  const doc = await Booking.create({ ...body, status: "pending" });
  res.status(201).json({ booking: toBookingDTO(doc.toObject()) });
});

// ---- admin CRUD endpoints (/api/admin/bookings)
const router = Router();

router.get("/", async (req, res) => {
  res.set("Cache-Control", "no-store");
  await connectDb();
  const docs = await Booking.find().sort({ createdAt: -1 }).lean();
  res.json({ bookings: docs.map(toBookingDTO) });
});

router.post("/", async (req, res) => {
  const body = parseBody(req, adminCreateSchema);
  await connectDb();
  const doc = await Booking.create(body);
  await logActivity(req.admin.email, "booking-created", "booking", String(doc._id), `${doc.name} — ${doc.shop}`);
  res.status(201).json({ booking: toBookingDTO(doc.toObject()) });
});

router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) throw new ApiError(404, "Booking not found");
  const patch = parseBody(req, adminUpdateSchema);
  await connectDb();
  const doc = await Booking.findByIdAndUpdate(id, { $set: patch }, { new: true, runValidators: true }).lean();
  if (!doc) throw new ApiError(404, "Booking not found");
  await logActivity(req.admin.email, "booking-updated", "booking", id, `${doc.name} (${doc.status})`);
  res.json({ booking: toBookingDTO(doc) });
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) throw new ApiError(404, "Booking not found");
  await connectDb();
  const doc = await Booking.findByIdAndDelete(id).lean();
  if (!doc) throw new ApiError(404, "Booking not found");
  await logActivity(req.admin.email, "booking-deleted", "booking", id, `${doc.name} — ${doc.shop}`);
  res.json({ ok: true });
});

export default router;

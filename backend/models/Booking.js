import mongoose, { Schema } from "mongoose";

const BookingSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    shop: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true },
    service: { type: String, default: "", trim: true },
    plan: { type: String, default: "", trim: true },
    preferredDate: { type: String, default: "", trim: true },
    preferredTime: { type: String, default: "", trim: true },
    message: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "pending",
      index: true,
    },
    notes: { type: String, default: "", trim: true },
  },
  { timestamps: true },
);

export const Booking = mongoose.models.Booking || mongoose.model("Booking", BookingSchema);

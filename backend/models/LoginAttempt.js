import mongoose, { Schema } from "mongoose";
const LoginAttemptSchema = new Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  windowStart: { type: Date, default: () => new Date() },
  blockedUntil: { type: Date, default: null },
  // Mongo removes the record automatically after this time.
  expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
});
export const LoginAttempt =
  mongoose.models.LoginAttempt || mongoose.model("LoginAttempt", LoginAttemptSchema);

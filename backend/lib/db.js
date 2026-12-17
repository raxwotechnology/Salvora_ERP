import mongoose from "mongoose";
const cache = global.__mongooseCache ?? (global.__mongooseCache = { conn: null, promise: null });
function normalizeMongoUri(raw) {
  let uri = String(raw || "").trim().replace(/^["']|["']$/g, "");
  const m = uri.match(/^(mongodb(?:\+srv)?:\/\/[^:]+:)(.+)(@[^@]+)$/);
  if (m && m[2].includes("@")) {
    uri = m[1] + encodeURIComponent(m[2]) + m[3];
  }
  return uri;
}

export const hasDb = () => Boolean(normalizeMongoUri(process.env.MONGODB_URI));

export async function connectDb() {
  const uri = normalizeMongoUri(process.env.MONGODB_URI);
  if (!uri) throw new Error("MONGODB_URI is not set. Copy .env.example to .env and fill it in.");
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 8000,
      ...(process.env.MONGODB_DB_NAME?.trim() ? { dbName: process.env.MONGODB_DB_NAME.trim() } : {}),
    };
    cache.promise = mongoose.connect(uri, opts);
  }
  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
  return cache.conn;
}

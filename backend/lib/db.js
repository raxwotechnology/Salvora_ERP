import mongoose from "mongoose";
const cache = global.__mongooseCache ?? (global.__mongooseCache = { conn: null, promise: null });
export const hasDb = () => Boolean(process.env.MONGODB_URI);

function resolveDbName(uri) {
  try {
    const parsed = new URL(uri);
    const pathDb = parsed.pathname.replace(/^\/+/, "").trim();
    return pathDb || "salvora";
  } catch {
    return "salvora";
  }
}

export async function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Copy .env.example to .env and fill it in.");
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, {
      dbName: resolveDbName(uri),
      bufferCommands: false,
      serverSelectionTimeoutMS: 8000,
    });
  }
  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
  return cache.conn;
}

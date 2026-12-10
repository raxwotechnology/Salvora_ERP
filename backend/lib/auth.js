import { connectDb } from "./db.js";
import { Admin } from "../models/Admin.js";
import { LEGACY_SESSION_COOKIE, SESSION_COOKIE, SESSION_SECONDS, verifySession } from "./jwt.js";
import { ApiError } from "./api.js";

function readCookie(req, name) {
  const pair = (req.headers.cookie || "")
    .split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(`${name}=`));
  return pair ? decodeURIComponent(pair.slice(name.length + 1)) : undefined;
}

/** Reads the session cookie, then confirms the account still exists, is active and the token is current. */
export async function getCurrentAdmin(req) {
  const token = readCookie(req, SESSION_COOKIE) || readCookie(req, LEGACY_SESSION_COOKIE);
  const session = await verifySession(token);
  if (!session) return null;
  try {
    await connectDb();
    const admin = await Admin.findById(session.sub).lean();
    if (!admin || !admin.isActive || admin.tokenVersion !== session.tv) return null;
    return { id: String(admin._id), email: admin.email, name: admin.name };
  } catch {
    return null;
  }
}

/** Blocks cross-site requests: state-changing calls must come from this site's own pages. */
export function assertSameOrigin(req) {
  if (req.method === "GET" || req.method === "HEAD") return;
  const origin = req.headers.origin;
  const host = req.headers["x-forwarded-host"] ?? req.headers.host;
  if (!origin || !host) throw new ApiError(403, "Cross-site request blocked");
  let originHost = "";
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new ApiError(403, "Cross-site request blocked");
  }
  if (originHost !== host) throw new ApiError(403, "Cross-site request blocked");
}

/** Express middleware for admin routes: 401/403 unless the request is from a signed-in admin. Sets req.admin. */
export async function requireAdmin(req, res, next) {
  assertSameOrigin(req);
  const admin = await getCurrentAdmin(req);
  if (!admin) throw new ApiError(401, "Please sign in again");
  req.admin = admin;
  next();
}

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
});

export const setSessionCookie = (res, token) =>
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions(), maxAge: SESSION_SECONDS * 1000 });

export const clearSessionCookie = (res) => {
  res.cookie(SESSION_COOKIE, "", { ...cookieOptions(), maxAge: 0 });
  res.cookie(LEGACY_SESSION_COOKIE, "", { ...cookieOptions(), maxAge: 0 });
};

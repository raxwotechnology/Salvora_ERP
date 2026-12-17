import { Router } from "express";
import bcrypt from "bcryptjs";
import { ApiError, clientKey, parseBody } from "../lib/api.js";
import { assertSameOrigin, clearSessionCookie, getCurrentAdmin, setSessionCookie } from "../lib/auth.js";
import { connectDb, hasDb } from "../lib/db.js";
import { signSession } from "../lib/jwt.js";
import { loginSchema } from "../lib/validators.js";
import { clearLoginFailures, loginBlockedFor, recordLoginFailure } from "../lib/rateLimit.js";
import { logActivity } from "../lib/activity.js";
import { Admin } from "../models/Admin.js";

const router = Router();

// Compared against when the email is unknown, so response time does not reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

function describeDbError(err) {
  const msg = String(err?.message || "");
  if (/bad auth|authentication failed/i.test(msg)) {
    return "MongoDB authentication failed — check the username and password in MONGODB_URI.";
  }
  if (/whitelist|IP|ServerSelection|timed out|ENOTFOUND|ECONNREFUSED/i.test(msg)) {
    return "Cannot reach MongoDB — check MongoDB Atlas Network Access (IP allow list) and MONGODB_URI.";
  }
  return "MongoDB connection failed — check MONGODB_URI and server logs.";
}

function safeDbMeta() {
  const raw = String(process.env.MONGODB_URI || "").trim().replace(/^["']|["']$/g, "");
  const m = raw.match(/^mongodb(?:\+srv)?:\/\/([^:]+):(.+)@([^/?]+)(\/[^?]*)?/);
  if (!m) return { parsed: false, length: raw.length };
  return {
    parsed: true,
    user: m[1],
    passLen: m[2].length,
    hasPercent: m[2].includes("%"),
    host: m[3],
    dbPath: m[4] || "/",
  };
}

// Lets the admin app ask "am I signed in?" and check real MongoDB connectivity before showing the login form.
router.get("/me", async (req, res) => {
  const dbReady = hasDb();
  if (!dbReady) {
    return res.json({ dbReady: false, dbConnected: false, dbError: "MONGODB_URI is not configured.", admin: null });
  }
  try {
    await connectDb();
    const admin = await getCurrentAdmin(req);
    return res.json({ dbReady: true, dbConnected: true, dbError: "", admin });
  } catch (err) {
    console.error("[auth/me] MongoDB check failed:", err?.message || err);
    return res.json({
      dbReady: true,
      dbConnected: false,
      dbError: describeDbError(err),
      dbMeta: safeDbMeta(),
      admin: null,
    });
  }
});

router.post("/login", async (req, res) => {
  assertSameOrigin(req);
  const { email, password } = parseBody(req, loginSchema);
  await connectDb();

  const key = clientKey(req);
  const wait = await loginBlockedFor(key);
  if (wait)
    throw new ApiError(429, `Too many failed attempts. Try again in ${Math.ceil(wait / 60)} minutes.`);

  const admin = await Admin.findOne({ email });
  const valid = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  if (!admin || !admin.isActive || !valid) {
    const nowBlocked = await recordLoginFailure(key);
    await logActivity(
      email,
      "login-failed",
      "admin",
      "",
      nowBlocked ? "Client blocked after repeated failures" : "",
    );
    throw new ApiError(
      nowBlocked ? 429 : 401,
      nowBlocked
        ? "Too many failed attempts. Sign-in is paused for 15 minutes."
        : "Incorrect email or password",
    );
  }

  await clearLoginFailures(key);
  const token = await signSession({ sub: String(admin._id), email: admin.email, tv: admin.tokenVersion });
  await logActivity(admin.email, "login", "admin", String(admin._id));
  setSessionCookie(res, token);
  res.json({ ok: true });
});

router.post("/logout", async (req, res) => {
  assertSameOrigin(req);
  const admin = await getCurrentAdmin(req);
  if (admin) await logActivity(admin.email, "logout", "admin", admin.id);
  clearSessionCookie(res);
  res.json({ ok: true });
});

export default router;

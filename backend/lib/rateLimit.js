import { LoginAttempt } from "../models/LoginAttempt.js";
const MAX_FAILURES = 5;
const WINDOW_MS = 10 * 60 * 1000;
const BLOCK_MS = 15 * 60 * 1000;
/** Returns seconds to wait if this client is blocked, otherwise 0. */
export async function loginBlockedFor(key) {
  const doc = await LoginAttempt.findOne({ key }).lean();
  if (doc?.blockedUntil && doc.blockedUntil.getTime() > Date.now()) {
    return Math.ceil((doc.blockedUntil.getTime() - Date.now()) / 1000);
  }
  return 0;
}
export async function recordLoginFailure(key) {
  const now = Date.now();
  const doc = await LoginAttempt.findOne({ key });
  let count = 1;
  let windowStart = new Date(now);
  if (doc && now - doc.windowStart.getTime() <= WINDOW_MS) {
    count = doc.count + 1;
    windowStart = doc.windowStart;
  }
  const blocked = count >= MAX_FAILURES;
  await LoginAttempt.findOneAndUpdate(
    { key },
    {
      key,
      count,
      windowStart,
      blockedUntil: blocked ? new Date(now + BLOCK_MS) : null,
      expiresAt: new Date(now + BLOCK_MS + WINDOW_MS),
    },
    { upsert: true },
  );
  return blocked;
}
export async function clearLoginFailures(key) {
  await LoginAttempt.deleteOne({ key });
}

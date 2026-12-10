// Session token helpers.
import { SignJWT, jwtVerify } from "jose";
export const SESSION_COOKIE = "salvora_admin";
export const LEGACY_SESSION_COOKIE = "mobixa_admin";
export const SESSION_SECONDS = 60 * 60 * 12; // 12 hours
function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to a random string of at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}
export async function signSession(p) {
  return new SignJWT({ email: p.email, tv: p.tv })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(p.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(secretKey());
}
export async function verifySession(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    if (!payload.sub || typeof payload.email !== "string" || typeof payload.tv !== "number") return null;
    return { sub: payload.sub, email: payload.email, tv: payload.tv };
  } catch {
    return null;
  }
}

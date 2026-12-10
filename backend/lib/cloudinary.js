import { createHash, randomUUID } from "node:crypto";
import { ApiError } from "./api.js";

export function imageContentType(buffer) {
  if (buffer.length < 12) return null;
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (buffer.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "image/png";
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export function getCloudinaryConfig() {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME?.trim() || "";
  const key = process.env.CLOUDINARY_API_KEY?.trim() || "";
  const secret = process.env.CLOUDINARY_API_SECRET?.trim() || "";
  const assetFolder = (process.env.CLOUDINARY_ASSET_FOLDER?.trim() || "").replace(/^\/+|\/+$/g, "");
  return { cloud, key, secret, assetFolder };
}

export function cloudinaryStatus() {
  const { cloud, key, secret } = getCloudinaryConfig();
  const count = [cloud, key, secret].filter(Boolean).length;
  if (count === 3 && /^[a-z0-9_-]+$/i.test(cloud)) return "cloudinary";
  if (count === 0) return "unconfigured";
  return "incomplete";
}

async function request(action, parameters, file) {
  const { cloud, key, secret } = getCloudinaryConfig();
  if (!cloud || !/^[a-z0-9_-]+$/i.test(cloud) || !key || !secret) {
    throw new ApiError(503, "Image uploads require Cloudinary to be configured on the server.");
  }
  const signed = { ...parameters, timestamp: String(Math.floor(Date.now() / 1000)) };
  const signatureInput = Object.keys(signed).sort().map((name) => `${name}=${signed[name]}`).join("&");
  const signature = createHash("sha256").update(signatureInput + secret).digest("hex");
  const body = new FormData();
  for (const [name, value] of Object.entries({ ...signed, signature, api_key: key })) body.set(name, value);
  if (file) body.set("file", new Blob([file.buffer], { type: file.type }), file.filename);

  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/${action}`, {
      method: "POST", body, signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) {
      console.error(`[Cloudinary ${action}] HTTP ${response.status}`);
      if (response.status === 403) {
        throw new ApiError(
          403,
          "Cloudinary denied upload permission (HTTP 403). Verify that this API key has Add assets permission for the target folder or product environment.",
        );
      }
      if (response.status === 401) {
        throw new ApiError(
          502,
          "Cloudinary rejected the server credentials. Verify CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
        );
      }
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    console.error(`[Cloudinary ${action}] ${error.name}: ${error.message}`);
    throw new ApiError(502, "Cloudinary could not complete the request. Please try again.");
  }
}

export async function uploadImage(buffer, filename) {
  const type = imageContentType(buffer);
  if (!type) throw new ApiError(400, "Choose a JPG, PNG or WebP image.");
  const { assetFolder } = getCloudinaryConfig();
  const id = `salvora-portfolio/${randomUUID()}`;
  const params = {
    public_id: id,
    overwrite: "false",
    ...(assetFolder ? { asset_folder: assetFolder } : {}),
  };
  try {
    const result = await request("upload", params, { buffer, type, filename });
    if (result.public_id !== id || !result.secure_url?.startsWith("https://")) {
      throw new ApiError(502, "Cloudinary returned an invalid image response.");
    }
    return { publicId: id, url: result.secure_url };
  } catch (error) {
    // A timed-out request may have reached Cloudinary before the connection closed.
    if (error.status === 502) await cleanupImage(id);
    throw error;
  }
}

export async function cleanupImage(publicId) {
  if (!publicId) return true;
  try {
    const response = await request("destroy", { public_id: publicId, invalidate: "true" });
    if (["ok", "not found"].includes(response.result)) return true;
  } catch {
    // Keep the failure visible to the admin and retain the public ID in the server log.
  }
  console.error("[Cloudinary] Cleanup failed for", publicId);
  return false;
}

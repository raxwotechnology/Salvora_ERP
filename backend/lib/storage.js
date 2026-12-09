import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { ApiError } from "./api.js";
import { ALLOWED_IMAGE_FORMATS, ALLOWED_VIDEO_FORMATS, MAX_VIDEO_BYTES } from "./constants.js";

// Uploaded photos and videos live here and are served at /uploads.
export const UPLOAD_DIR = process.env.UPLOAD_DIR || (process.env.VERCEL ? path.join("/tmp", "salvora-uploads") : path.join(process.cwd(), "uploads"));

const extOf = (name) => path.extname(name).slice(1).toLowerCase();

export const fileKind = (name) => {
  const ext = extOf(name);
  if (ALLOWED_IMAGE_FORMATS.includes(ext)) return "image";
  if (ALLOWED_VIDEO_FORMATS.includes(ext)) return "video";
  return null;
};

/** Express middleware: accepts one file in the "file" field, saved with a random name. */
const uploader = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => fs.mkdir(UPLOAD_DIR, { recursive: true }, (err) => cb(err, UPLOAD_DIR)),
    filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}.${extOf(file.originalname)}`),
  }),
  limits: { fileSize: MAX_VIDEO_BYTES, files: 1 },
  fileFilter: (req, file, cb) =>
    fileKind(file.originalname)
      ? cb(null, true)
      : cb(new ApiError(400, "Only JPG, PNG, WebP images and MP4, WebM videos are allowed")),
}).single("file");

export const receiveFile = (req, res, next) =>
  uploader(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      return next(new ApiError(400, err.code === "LIMIT_FILE_SIZE" ? "File is too large" : err.message));
    }
    next(err);
  });

/** Deletes a stored file. A file that is already gone counts as success. */
export const removeUpload = (fileName) =>
  fs.promises.unlink(path.join(UPLOAD_DIR, path.basename(fileName))).catch((err) => {
    if (err.code !== "ENOENT") throw err;
  });

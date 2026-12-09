import {
  ALLOWED_IMAGE_FORMATS,
  ALLOWED_VIDEO_FORMATS,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
} from "@/lib/constants";
import { formatBytes } from "@/lib/media-utils";
/** Returns an error message if the file is not allowed, otherwise the kind of upload. */
export function checkFile(file) {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (ALLOWED_IMAGE_FORMATS.includes(ext)) {
    if (file.size > MAX_IMAGE_BYTES)
      return {
        error: `${file.name} is ${formatBytes(file.size)}. Images can be up to ${formatBytes(MAX_IMAGE_BYTES)}.`,
      };
    return { kind: "image" };
  }
  if (ALLOWED_VIDEO_FORMATS.includes(ext)) {
    if (file.size > MAX_VIDEO_BYTES)
      return {
        error: `${file.name} is ${formatBytes(file.size)}. Videos can be up to ${formatBytes(MAX_VIDEO_BYTES)}.`,
      };
    return { kind: "video" };
  }
  return { error: `${file.name}: only JPG, PNG, WebP images and MP4, WebM videos are allowed.` };
}
/** Sends the file to the server (multipart), reporting progress 0..100. Resolves with the new media item. */
export function uploadFile(file, title, onProgress) {
  const form = new FormData();
  form.append("title", title);
  form.append("file", file);
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media/upload");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onerror = () => reject(new Error("Upload failed. Check your connection and try again."));
    xhr.onload = () => {
      let data = null;
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        /* not JSON */
      }
      if (xhr.status === 401) window.location.href = "/admin/login";
      if (xhr.status >= 200 && xhr.status < 300 && data?.media) resolve(data.media);
      else reject(new Error(data?.error || "The server rejected the upload."));
    };
    xhr.send(form);
  });
}

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtu.be",
]);
const VIMEO_HOSTS = new Set(["vimeo.com", "www.vimeo.com", "player.vimeo.com"]);
const YT_ID = /^[A-Za-z0-9_-]{11}$/;
/** Accepts only YouTube and Vimeo links and extracts the video id. Anything else returns null. */
export function parseVideoUrl(input) {
  let u;
  try {
    u = new URL(input.trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const host = u.hostname.toLowerCase();
  if (YOUTUBE_HOSTS.has(host)) {
    let id = "";
    if (host.endsWith("youtu.be")) id = u.pathname.slice(1).split("/")[0];
    else if (u.pathname === "/watch") id = u.searchParams.get("v") ?? "";
    else {
      const m = u.pathname.match(/^\/(?:embed|shorts|live)\/([^/?#]+)/);
      id = m?.[1] ?? "";
    }
    return YT_ID.test(id) ? { source: "youtube", externalId: id } : null;
  }
  if (VIMEO_HOSTS.has(host)) {
    const m = u.pathname.match(/(?:^\/video\/|^\/)(\d{6,12})(?:\/|$)/);
    return m ? { source: "vimeo", externalId: m[1] } : null;
  }
  return null;
}
export function embedUrl(source, externalId) {
  if (source === "youtube")
    return `https://www.youtube-nocookie.com/embed/${externalId}?rel=0&modestbranding=1`;
  if (source === "vimeo") return `https://player.vimeo.com/video/${externalId}`;
  return "";
}
export function youtubeThumb(id) {
  return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
}
/** Adds Cloudinary delivery transformations (auto format, auto quality, width) to an image URL. */
export function optimizeImage(url, width = 900) {
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  if (/\/upload\/[^/]*(f_auto|q_auto|w_\d+)/.test(url)) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width},c_limit/`);
}
export function formatBytes(bytes) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
export function slugify(input) {
  return (
    input
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "item"
  );
}

import app from "../../../backend/app.js";

export const config = {
  api: {
    bodyParser: false,
    externalResolver: true,
  },
};

export default function handler(req, res) {
  const segments = req.query.path ?? [];
  // Next may retain the original URL on a rewrite. Express uses the /api mounts.
  if (!req.url.startsWith("/api/")) {
    const query = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
    req.url = `/api/${segments.map(encodeURIComponent).join("/")}${query}`;
  }
  return app(req, res);
}

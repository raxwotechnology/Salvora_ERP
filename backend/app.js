import express from "express";
import publicRoutes from "./routes/public.js";
import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";
import { errorHandler } from "./lib/api.js";
import { UPLOAD_DIR } from "./lib/storage.js";

const app = express();
app.disable("x-powered-by");

app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  });
  next();
});
app.use(express.json({ limit: "200kb" }));

const siteUrl = () => process.env.SITE_URL || "http://localhost:3000";

app.get("/api/robots.txt", (req, res) =>
  res
    .type("text/plain")
    .send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nSitemap: ${siteUrl()}/sitemap.xml\n`,
    ),
);
app.get("/api/sitemap.xml", (req, res) =>
  res
    .type("application/xml")
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${siteUrl()}</loc><changefreq>weekly</changefreq><priority>1</priority></url></urlset>\n`,
    ),
);

app.use("/api/uploads", express.static(UPLOAD_DIR, { maxAge: "7d", index: false }));
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", publicRoutes);
app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

app.use(errorHandler);

export default app;

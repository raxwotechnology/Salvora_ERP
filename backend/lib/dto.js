import { DEFAULT_PROJECT, DEFAULT_SETTINGS } from "./defaults.js";
import { embedUrl } from "./media-utils.js";
export function toCategoryDTO(c) {
  return {
    id: String(c._id),
    name: c.name,
    slug: c.slug,
    displayOrder: c.displayOrder ?? 0,
    isVisible: c.isVisible !== false,
  };
}
export function toMediaDTO(m, categoryNames) {
  const categoryId = m.categoryId ? String(m.categoryId) : null;
  let isCloudImg = false;
  if (m.type === "image" && m.source === "cloudinary" && typeof m.url === "string") {
    try {
      const parsed = new URL(m.url);
      isCloudImg =
        parsed.protocol === "https:" &&
        parsed.hostname === "res.cloudinary.com" &&
        parsed.pathname.includes("/upload/");
    } catch {
      isCloudImg = false;
    }
  }
  const url = m.type === "image" ? (isCloudImg ? m.url : "") : m.url;
  return {
    id: String(m._id),
    title: m.title,
    caption: m.caption ?? "",
    altText: m.altText ?? "",
    type: m.type,
    source: m.source,
    url,
    externalId: m.externalId ?? "",
    embedUrl: m.type === "video" ? embedUrl(m.source, m.externalId ?? "") : "",
    thumbnailUrl: m.type === "image" ? url : (m.thumbnailUrl || ""),
    categoryId,
    categoryName: categoryId ? (categoryNames.get(categoryId) ?? "") : "",
    displayOrder: m.displayOrder ?? 0,
    isFeatured: Boolean(m.isFeatured),
    status: m.status,
    bytes: m.bytes ?? 0,
    createdAt: new Date(m.createdAt).toISOString(),
  };
}
export function toProjectDTO(p) {
  if (!p) return DEFAULT_PROJECT;
  const d = DEFAULT_PROJECT;
  return {
    title: p.title ?? d.title,
    subtitle: p.subtitle ?? d.subtitle,
    eyebrow: p.eyebrow ?? d.eyebrow,
    summary: p.summary ?? d.summary,
    overviewHeading: p.overviewHeading ?? d.overviewHeading,
    overview: p.overview ?? d.overview,
    liveUrl: p.liveUrl ?? d.liveUrl,
    facts: (p.facts ?? d.facts).map((f) => ({ label: f.label, value: f.value })),
    features: (p.features ?? d.features).map((f) => ({ title: f.title, description: f.description })),
    technologies: (p.technologies ?? d.technologies).map((t) => ({ name: t.name, category: t.category })),
    responsibilities: [...(p.responsibilities ?? d.responsibilities)],
    outcomes: (p.outcomes ?? d.outcomes).map((o) => ({ title: o.title, description: o.description })),
  };
}
export function toSettingsDTO(s) {
  if (!s) return DEFAULT_SETTINGS;
  const d = DEFAULT_SETTINGS;
  return {
    ownerName: s.ownerName ?? d.ownerName,
    contactEmail: s.contactEmail ?? d.contactEmail,
    socialLinks: (s.socialLinks ?? d.socialLinks).map((l) => ({ label: l.label, url: l.url })),
    seoTitle: s.seoTitle || d.seoTitle,
    seoDescription: s.seoDescription || d.seoDescription,
  };
}
export function toActivityDTO(a) {
  return {
    id: String(a._id),
    adminEmail: a.adminEmail,
    action: a.action,
    resourceType: a.resourceType,
    resourceId: a.resourceId,
    detail: a.detail,
    createdAt: new Date(a.createdAt).toISOString(),
  };
}

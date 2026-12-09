import { z } from "zod";
const text = (max) => z.string().trim().max(max);
const httpUrl = z
  .string()
  .trim()
  .url("Enter a valid URL")
  .refine((u) => /^https?:\/\//i.test(u), "URL must start with http:// or https://");
const optionalUrl = z.union([z.literal(""), httpUrl]);
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password").max(200),
});
export const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password").max(200),
  newPassword: z.string().min(12, "New password must be at least 12 characters").max(200),
});
export const projectSchema = z.object({
  title: text(120).min(1, "Title is required"),
  subtitle: text(160),
  eyebrow: text(120),
  summary: text(400),
  overviewHeading: text(160),
  overview: text(2000),
  liveUrl: optionalUrl,
  facts: z.array(z.object({ label: text(40).min(1), value: text(160) })).max(8),
  features: z
    .array(z.object({ title: text(80).min(1, "Feature title is required"), description: text(240) }))
    .max(24),
  technologies: z.array(z.object({ name: text(40).min(1), category: text(40) })).max(40),
  responsibilities: z.array(text(160).min(1)).max(20),
  outcomes: z.array(z.object({ title: text(80).min(1), description: text(240) })).max(8),
});
export const settingsSchema = z.object({
  ownerName: text(80),
  contactEmail: z.union([z.literal(""), z.string().trim().email("Enter a valid email")]),
  socialLinks: z.array(z.object({ label: text(40).min(1), url: httpUrl })).max(8),
  seoTitle: text(70),
  seoDescription: text(180),
});
export const categoryCreateSchema = z.object({
  name: text(40).min(1, "Name is required"),
});
export const categoryUpdateSchema = z.object({
  name: text(40).min(1).optional(),
  isVisible: z.boolean().optional(),
});
export const statusSchema = z.enum(["draft", "published", "hidden"]);
export const mediaUpdateSchema = z.object({
  title: text(120).min(1, "Title is required").optional(),
  caption: text(240).optional(),
  altText: text(240).optional(),
  categoryId: z.string().nullable().optional(),
  status: statusSchema.optional(),
  isFeatured: z.boolean().optional(),
  thumbnailUrl: optionalUrl.optional(),
});
// Adding a YouTube/Vimeo link. File uploads go through /media/upload instead.
export const mediaCreateSchema = z.object({
  kind: z.literal("external"),
  url: httpUrl,
  title: text(120).min(1, "Title is required"),
  caption: text(240).default(""),
  categoryId: z.string().nullable().default(null),
  status: statusSchema.default("draft"),
  thumbnailUrl: optionalUrl.default(""),
});
export const reorderSchema = z.object({ ids: z.array(z.string().min(1)).min(1).max(500) });

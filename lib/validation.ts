import { z } from "zod";

export const furtherReadingSchema = z.object({
  title: z.string().min(1),
  author: z.string().min(1),
  source: z.string().min(1),
});

export const articleAuthorSchema = z.object({
  name: z.string().min(1).max(120),
  role: z.string().max(120).optional().default("Editorial Desk"),
  bio: z.string().max(500).optional().default(""),
});

export const createArticleSchema = z.object({
  slug: z.string().max(160).optional(),
  title: z.string().min(3, "Title must be at least 3 characters").max(220),
  subtitle: z.string().max(320).optional().default(""),
  excerpt: z.string().min(10, "Excerpt must be at least 10 characters").max(500),
  content: z.string().min(20, "Article content must be at least 20 characters"),
  author: articleAuthorSchema.optional(),
  publishedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .optional(),
  coverImage: z.string().max(500).optional(),
  coverCaption: z.string().max(320).optional(),
  featured: z.boolean().optional().default(false),
  featuredRank: z.number().int().min(1).max(10).optional(),
  status: z.enum(["published", "draft"]).optional().default("published"),
  theme: z.string().min(2).max(120),
  period: z.string().min(2).max(120),
  people: z.string().min(2).max(120),
  places: z.string().min(2).max(120),
  things: z.string().min(2).max(120),
  furtherReading: z.array(furtherReadingSchema).optional(),
});

export const updateArticleSchema = createArticleSchema.partial();

export const batchPayloadSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("import"),
    articles: z.array(createArticleSchema).min(1),
  }),
  z.object({
    action: z.literal("reset-seed"),
  }),
  z.object({
    action: z.literal("clear"),
  }),
]);

export const subscriberSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  name: z.string().max(120).optional(),
});

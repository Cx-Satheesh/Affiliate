// ============================================================================
// Blog Validation Schemas
// ============================================================================

import { z } from "zod";

export const createBlogPostSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  slug: z.string().min(2, "Slug must be at least 2 characters").optional(),
  excerpt: z.string().max(500, "Excerpt max 500 characters").optional(),
  content: z.string().min(10, "Content must be at least 10 characters"),
  coverImage: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  publishedAt: z.coerce.date().optional(),
  blogCategoryId: z.string().optional().nullable(),
  categoryId: z.string().optional().nullable(),
  metaTitle: z.string().max(70, "Meta title max 70 characters").optional(),
  metaDescription: z.string().max(160, "Meta description max 160 characters").optional(),
  keywords: z.array(z.string()).optional().default([]),
  canonicalUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
});

export const updateBlogPostSchema = createBlogPostSchema.partial();

export const createBlogCategorySchema = z.object({
  name: z.string().min(2, "Category name must be at least 2 characters"),
  slug: z.string().min(2).optional(),
  description: z.string().optional(),
});

export type CreateBlogPostInput = z.infer<typeof createBlogPostSchema>;
export type UpdateBlogPostInput = z.infer<typeof updateBlogPostSchema>;
export type CreateBlogCategoryInput = z.infer<typeof createBlogCategorySchema>;

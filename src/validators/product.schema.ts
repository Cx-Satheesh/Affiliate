// ============================================================================
// Product Validation Schemas
// ============================================================================

import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().min(2, "Product name must be at least 2 characters"),
  slug: z.string().min(2, "Slug must be at least 2 characters").optional(),
  description: z.string().optional(),
  shortDescription: z.string().max(300, "Short description max 300 characters").optional(),
  features: z.array(z.string()).optional().default([]),
  status: z.enum(["DRAFT", "PENDING_REVIEW", "APPROVED", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  isFeatured: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  basePrice: z.coerce.number().min(0, "Price must be positive").optional(),
  originalPrice: z.coerce.number().min(0, "Price must be positive").optional(),
  categoryId: z.string().min(1, "Category is required"),
  brandId: z.string().optional(),
  metaTitle: z.string().max(70, "Meta title max 70 characters").optional(),
  metaDescription: z.string().max(160, "Meta description max 160 characters").optional(),
  keywords: z.array(z.string()).optional().default([]),
  canonicalUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
});

export const updateProductSchema = createProductSchema.partial();

export const productSpecificationSchema = z.object({
  name: z.string().min(1, "Specification name is required"),
  value: z.string().min(1, "Specification value is required"),
  group: z.string().optional(),
  sortOrder: z.number().default(0),
});

export const productImageSchema = z.object({
  url: z.string().url("Invalid image URL"),
  alt: z.string().optional(),
  sortOrder: z.number().default(0),
});

export const productFilterSchema = z.object({
  search: z.string().optional(),
  categoryId: z.string().optional(),
  brandId: z.string().optional(),
  status: z.enum(["DRAFT", "PENDING_REVIEW", "APPROVED", "PUBLISHED", "ARCHIVED"]).optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  sourceId: z.string().optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  isFeatured: z.boolean().optional(),
  isTrending: z.boolean().optional(),
  sortBy: z.enum(["name", "price", "rating", "newest", "popular"]).default("newest"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(12),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductSpecificationInput = z.infer<typeof productSpecificationSchema>;
export type ProductImageInput = z.infer<typeof productImageSchema>;
export type ProductFilterInput = z.infer<typeof productFilterSchema>;

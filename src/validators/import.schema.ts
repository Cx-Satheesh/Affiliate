// ============================================================================
// Import Validation Schemas
// ============================================================================

import { z } from "zod";

export const importProductRowSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  shortDescription: z.string().optional(),
  category: z.string().min(1, "Category is required"),
  brand: z.string().optional(),
  basePrice: z.coerce.number().min(0).optional(),
  originalPrice: z.coerce.number().min(0).optional(),
  features: z.string().optional(), // comma-separated
  affiliateSource: z.string().optional(),
  affiliateUrl: z.string().url().optional().or(z.literal("")),
  affiliatePrice: z.coerce.number().min(0).optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
  status: z.enum(["DRAFT", "PENDING_REVIEW", "APPROVED", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  keywords: z.string().optional(), // comma-separated
});

export const importConfigSchema = z.object({
  skipDuplicates: z.boolean().default(true),
  defaultStatus: z.enum(["DRAFT", "PENDING_REVIEW", "APPROVED", "PUBLISHED"]).default("DRAFT"),
  createMissingCategories: z.boolean().default(true),
  createMissingBrands: z.boolean().default(true),
});

export type ImportProductRow = z.infer<typeof importProductRowSchema>;
export type ImportConfig = z.infer<typeof importConfigSchema>;

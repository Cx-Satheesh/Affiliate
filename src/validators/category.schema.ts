// ============================================================================
// Category Validation Schemas
// ============================================================================

import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().min(2, "Category name must be at least 2 characters"),
  slug: z.string().min(2, "Slug must be at least 2 characters").optional(),
  description: z.string().optional(),
  image: z.string().optional(),
  icon: z.string().optional(),
  parentId: z.string().optional().nullable(),
  metaTitle: z.string().max(70, "Meta title max 70 characters").optional(),
  metaDescription: z.string().max(160, "Meta description max 160 characters").optional(),
  keywords: z.array(z.string()).optional().default([]),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().default(0),
});

export const updateCategorySchema = createCategorySchema.partial();

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

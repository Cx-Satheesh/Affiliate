// ============================================================================
// Affiliate Validation Schemas
// ============================================================================

import { z } from "zod";

export const createAffiliateSourceSchema = z.object({
  name: z.string().min(1, "Source name is required"),
  slug: z.string().min(1, "Slug is required").optional(),
  logo: z.string().optional(),
  website: z.string().url("Invalid URL").optional().or(z.literal("")),
  isActive: z.boolean().default(true),
  apiKey: z.string().optional(),
  apiSecret: z.string().optional(),
  trackingId: z.string().optional(),
  config: z.any().optional(),
});

export const updateAffiliateSourceSchema = createAffiliateSourceSchema.partial();

export const createAffiliateLinkSchema = z.object({
  url: z.string().url("Invalid affiliate URL"),
  currentPrice: z.coerce.number().min(0, "Price must be positive").optional(),
  originalPrice: z.coerce.number().min(0, "Price must be positive").optional(),
  isAvailable: z.boolean().default(true),
  externalId: z.string().optional(),
  productId: z.string().min(1, "Product is required"),
  sourceId: z.string().min(1, "Source is required"),
});

export const updateAffiliateLinkSchema = createAffiliateLinkSchema.partial();

export type CreateAffiliateSourceInput = z.infer<typeof createAffiliateSourceSchema>;
export type UpdateAffiliateSourceInput = z.infer<typeof updateAffiliateSourceSchema>;
export type CreateAffiliateLinkInput = z.infer<typeof createAffiliateLinkSchema>;
export type UpdateAffiliateLinkInput = z.infer<typeof updateAffiliateLinkSchema>;

// ============================================================================
// SEO Validation Schemas
// ============================================================================

import { z } from "zod";

export const seoSettingsSchema = z.object({
  siteTitleTemplate: z.string().default("%s | AffiliatePro"),
  defaultDescription: z.string().max(160).optional(),
  defaultKeywords: z.array(z.string()).optional(),
  ogImage: z.string().optional(),
  twitterHandle: z.string().optional(),
  googleVerification: z.string().optional(),
  bingVerification: z.string().optional(),
  robotsDirectives: z.string().optional(),
});

export const pageMetaSchema = z.object({
  metaTitle: z.string().max(70, "Meta title max 70 characters").optional(),
  metaDescription: z.string().max(160, "Meta description max 160 characters").optional(),
  keywords: z.array(z.string()).optional(),
  canonicalUrl: z.string().url().optional().or(z.literal("")),
  ogImage: z.string().optional(),
  noIndex: z.boolean().default(false),
  noFollow: z.boolean().default(false),
});

export type SeoSettingsInput = z.infer<typeof seoSettingsSchema>;
export type PageMetaInput = z.infer<typeof pageMetaSchema>;

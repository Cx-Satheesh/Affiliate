// ============================================================================
// Affiliate Source Server Actions
// ============================================================================

"use server";

import { revalidatePath } from "next/cache";
import { affiliateRepository } from "@/repositories/affiliate.repository";
import { settingsRepository } from "@/repositories/settings.repository";
import { createAffiliateSourceSchema } from "@/validators/affiliate.schema";
import { auth } from "@/lib/auth";
import type { ActionResponse } from "@/types";
import slugify from "slugify";

export async function createAffiliateSource(formData: FormData): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  const rawData = {
    name: formData.get("name") as string,
    slug: (formData.get("slug") as string) || undefined,
    logo: formData.get("logo") as string,
    website: formData.get("website") as string,
    isActive: formData.get("isActive") !== "false",
    apiKey: formData.get("apiKey") as string,
    apiSecret: formData.get("apiSecret") as string,
    trackingId: formData.get("trackingId") as string,
  };

  if (!rawData.slug) rawData.slug = slugify(rawData.name, { lower: true, strict: true });

  const validated = createAffiliateSourceSchema.safeParse(rawData);
  if (!validated.success) {
    return { success: false, error: "Validation failed", errors: validated.error.flatten().fieldErrors as Record<string, string[]> };
  }

  try {
    await affiliateRepository.createSource({
      name: validated.data.name,
      slug: validated.data.slug || slugify(validated.data.name, { lower: true, strict: true }),
      logo: validated.data.logo,
      website: validated.data.website,
      isActive: validated.data.isActive,
      apiKey: validated.data.apiKey,
      apiSecret: validated.data.apiSecret,
      trackingId: validated.data.trackingId,
    });

    await settingsRepository.createAuditLog({ action: "CREATE", entity: "AffiliateSource", entityId: validated.data.slug!, userId: session.user.id });
    revalidatePath("/admin/affiliate-sources");
    return { success: true };
  } catch (error) {
    console.error("Create affiliate source error:", error);
    return { success: false, error: "Failed to create affiliate source" };
  }
}

export async function updateAffiliateSource(id: string, formData: FormData): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    await affiliateRepository.updateSource(id, {
      name: formData.get("name") as string,
      slug: formData.get("slug") as string,
      logo: formData.get("logo") as string,
      website: formData.get("website") as string,
      isActive: formData.get("isActive") !== "false",
      apiKey: formData.get("apiKey") as string || undefined,
      apiSecret: formData.get("apiSecret") as string || undefined,
      trackingId: formData.get("trackingId") as string,
    });

    await settingsRepository.createAuditLog({ action: "UPDATE", entity: "AffiliateSource", entityId: id, userId: session.user.id });
    revalidatePath("/admin/affiliate-sources");
    return { success: true };
  } catch (error) {
    console.error("Update affiliate source error:", error);
    return { success: false, error: "Failed to update affiliate source" };
  }
}

export async function deleteAffiliateSource(id: string): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    await affiliateRepository.deleteSource(id);
    await settingsRepository.createAuditLog({ action: "DELETE", entity: "AffiliateSource", entityId: id, userId: session.user.id });
    revalidatePath("/admin/affiliate-sources");
    return { success: true };
  } catch (error) {
    console.error("Delete affiliate source error:", error);
    return { success: false, error: "Failed to delete affiliate source" };
  }
}

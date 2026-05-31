// ============================================================================
// Brand Server Actions
// ============================================================================

"use server";

import { revalidatePath } from "next/cache";
import { brandRepository } from "@/repositories/brand.repository";
import { settingsRepository } from "@/repositories/settings.repository";
import { createBrandSchema } from "@/validators/brand.schema";
import { auth } from "@/lib/auth";
import type { ActionResponse } from "@/types";
import slugify from "slugify";

export async function createBrand(formData: FormData): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  const rawData = {
    name: formData.get("name") as string,
    slug: (formData.get("slug") as string) || undefined,
    logo: formData.get("logo") as string,
    description: formData.get("description") as string,
    website: formData.get("website") as string,
    isActive: formData.get("isActive") !== "false",
  };

  if (!rawData.slug) {
    rawData.slug = slugify(rawData.name, { lower: true, strict: true });
  }

  const validated = createBrandSchema.safeParse(rawData);
  if (!validated.success) {
    return { success: false, error: "Validation failed", errors: validated.error.flatten().fieldErrors as Record<string, string[]> };
  }

  try {
    await brandRepository.create({
      name: validated.data.name,
      slug: validated.data.slug || slugify(validated.data.name, { lower: true, strict: true }),
      logo: validated.data.logo,
      description: validated.data.description,
      website: validated.data.website,
      isActive: validated.data.isActive,
    });

    await settingsRepository.createAuditLog({ action: "CREATE", entity: "Brand", entityId: validated.data.slug!, userId: session.user.id });
    revalidatePath("/admin/brands");
    return { success: true };
  } catch (error) {
    console.error("Create brand error:", error);
    return { success: false, error: "Failed to create brand" };
  }
}

export async function updateBrand(id: string, formData: FormData): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    await brandRepository.update(id, {
      name: formData.get("name") as string,
      slug: formData.get("slug") as string,
      logo: formData.get("logo") as string,
      description: formData.get("description") as string,
      website: formData.get("website") as string,
      isActive: formData.get("isActive") !== "false",
    });

    await settingsRepository.createAuditLog({ action: "UPDATE", entity: "Brand", entityId: id, userId: session.user.id });
    revalidatePath("/admin/brands");
    return { success: true };
  } catch (error) {
    console.error("Update brand error:", error);
    return { success: false, error: "Failed to update brand" };
  }
}

export async function deleteBrand(id: string): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    await brandRepository.delete(id);
    await settingsRepository.createAuditLog({ action: "DELETE", entity: "Brand", entityId: id, userId: session.user.id });
    revalidatePath("/admin/brands");
    return { success: true };
  } catch (error) {
    console.error("Delete brand error:", error);
    return { success: false, error: "Failed to delete brand" };
  }
}

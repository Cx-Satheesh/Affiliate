// ============================================================================
// Category Server Actions
// ============================================================================

"use server";

import { revalidatePath } from "next/cache";
import { categoryRepository } from "@/repositories/category.repository";
import { settingsRepository } from "@/repositories/settings.repository";
import { createCategorySchema, updateCategorySchema } from "@/validators/category.schema";
import { auth } from "@/lib/auth";
import type { ActionResponse } from "@/types";
import slugify from "slugify";

export async function createCategory(formData: FormData): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  const rawData = {
    name: formData.get("name") as string,
    slug: formData.get("slug") as string,
    description: formData.get("description") as string,
    image: formData.get("image") as string,
    icon: formData.get("icon") as string,
    parentId: (formData.get("parentId") as string) || null,
    metaTitle: formData.get("metaTitle") as string,
    metaDescription: formData.get("metaDescription") as string,
    keywords: formData.get("keywords") ? (formData.get("keywords") as string).split(",").map((k) => k.trim()) : [],
    isActive: formData.get("isActive") === "true",
    sortOrder: parseInt(formData.get("sortOrder") as string) || 0,
  };

  // Auto-generate slug if not provided
  if (!rawData.slug) {
    rawData.slug = slugify(rawData.name, { lower: true, strict: true });
  }

  const validated = createCategorySchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: "Validation failed",
      errors: validated.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    const parentConnect = validated.data.parentId
      ? { parent: { connect: { id: validated.data.parentId } } }
      : {};

    await categoryRepository.create({
      name: validated.data.name,
      slug: validated.data.slug!,
      description: validated.data.description,
      image: validated.data.image,
      icon: validated.data.icon,
      metaTitle: validated.data.metaTitle,
      metaDescription: validated.data.metaDescription,
      keywords: validated.data.keywords || [],
      isActive: validated.data.isActive,
      sortOrder: validated.data.sortOrder,
      ...parentConnect,
    });

    await settingsRepository.createAuditLog({
      action: "CREATE",
      entity: "Category",
      entityId: validated.data.slug!,
      userId: session.user.id,
    });

    revalidatePath("/admin/categories");
    revalidatePath("/categories");

    return { success: true };
  } catch (error) {
    console.error("Create category error:", error);
    return { success: false, error: "Failed to create category" };
  }
}

export async function updateCategory(id: string, formData: FormData): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  const rawData = {
    name: formData.get("name") as string,
    slug: formData.get("slug") as string,
    description: formData.get("description") as string,
    image: formData.get("image") as string,
    icon: formData.get("icon") as string,
    parentId: (formData.get("parentId") as string) || null,
    metaTitle: formData.get("metaTitle") as string,
    metaDescription: formData.get("metaDescription") as string,
    keywords: formData.get("keywords") ? (formData.get("keywords") as string).split(",").map((k) => k.trim()) : [],
    isActive: formData.get("isActive") === "true",
    sortOrder: parseInt(formData.get("sortOrder") as string) || 0,
  };

  const validated = updateCategorySchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: "Validation failed",
      errors: validated.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    await categoryRepository.update(id, {
      ...validated.data,
      parent: validated.data.parentId
        ? { connect: { id: validated.data.parentId } }
        : { disconnect: true },
    });

    await settingsRepository.createAuditLog({
      action: "UPDATE",
      entity: "Category",
      entityId: id,
      userId: session.user.id,
    });

    revalidatePath("/admin/categories");
    revalidatePath("/categories");

    return { success: true };
  } catch (error) {
    console.error("Update category error:", error);
    return { success: false, error: "Failed to update category" };
  }
}

export async function deleteCategory(id: string): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    await categoryRepository.delete(id);

    await settingsRepository.createAuditLog({
      action: "DELETE",
      entity: "Category",
      entityId: id,
      userId: session.user.id,
    });

    revalidatePath("/admin/categories");
    revalidatePath("/categories");

    return { success: true };
  } catch (error) {
    console.error("Delete category error:", error);
    return { success: false, error: "Failed to delete category. It may have associated products." };
  }
}

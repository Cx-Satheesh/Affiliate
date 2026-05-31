// ============================================================================
// Product Server Actions
// ============================================================================

"use server";

import { revalidatePath } from "next/cache";
import { productRepository } from "@/repositories/product.repository";
import { settingsRepository } from "@/repositories/settings.repository";
import { createProductSchema, updateProductSchema } from "@/validators/product.schema";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import type { ActionResponse, ProductWithRelations } from "@/types";
import slugify from "slugify";

export async function createProduct(formData: FormData): Promise<ActionResponse<ProductWithRelations>> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  const rawData = {
    name: formData.get("name") as string,
    slug: formData.get("slug") as string,
    description: formData.get("description") as string,
    shortDescription: formData.get("shortDescription") as string,
    features: formData.get("features")
      ? (formData.get("features") as string).split("\n").filter(Boolean)
      : [],
    status: (formData.get("status") as string) || "DRAFT",
    isFeatured: formData.get("isFeatured") === "true",
    isTrending: formData.get("isTrending") === "true",
    basePrice: formData.get("basePrice") ? parseFloat(formData.get("basePrice") as string) : undefined,
    originalPrice: formData.get("originalPrice") ? parseFloat(formData.get("originalPrice") as string) : undefined,
    categoryId: formData.get("categoryId") as string,
    brandId: (formData.get("brandId") as string) || undefined,
    metaTitle: formData.get("metaTitle") as string,
    metaDescription: formData.get("metaDescription") as string,
    keywords: formData.get("keywords")
      ? (formData.get("keywords") as string).split(",").map((k) => k.trim())
      : [],
  };

  if (!rawData.slug) {
    rawData.slug = slugify(rawData.name, { lower: true, strict: true });
  }

  const validated = createProductSchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: "Validation failed",
      errors: validated.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    const product = await productRepository.create({
      name: validated.data.name,
      slug: validated.data.slug || slugify(validated.data.name, { lower: true, strict: true }),
      description: validated.data.description,
      shortDescription: validated.data.shortDescription,
      features: validated.data.features || [],
      status: validated.data.status as never,
      isFeatured: validated.data.isFeatured,
      isTrending: validated.data.isTrending,
      basePrice: validated.data.basePrice,
      originalPrice: validated.data.originalPrice,
      keywords: validated.data.keywords || [],
      metaTitle: validated.data.metaTitle,
      metaDescription: validated.data.metaDescription,
      category: { connect: { id: validated.data.categoryId } },
      ...(validated.data.brandId
        ? { brand: { connect: { id: validated.data.brandId } } }
        : {}),
    });

    await settingsRepository.createAuditLog({
      action: "CREATE",
      entity: "Product",
      entityId: product.id,
      userId: session.user.id,
    });

    revalidatePath("/admin/products");
    revalidatePath("/products");

    return { success: true, data: product };
  } catch (error) {
    console.error("Create product error:", error);
    return { success: false, error: "Failed to create product" };
  }
}

export async function updateProduct(id: string, formData: FormData): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  const rawData = {
    name: formData.get("name") as string,
    slug: formData.get("slug") as string,
    description: formData.get("description") as string,
    shortDescription: formData.get("shortDescription") as string,
    features: formData.get("features")
      ? (formData.get("features") as string).split("\n").filter(Boolean)
      : [],
    status: formData.get("status") as string,
    isFeatured: formData.get("isFeatured") === "true",
    isTrending: formData.get("isTrending") === "true",
    basePrice: formData.get("basePrice") ? parseFloat(formData.get("basePrice") as string) : undefined,
    originalPrice: formData.get("originalPrice") ? parseFloat(formData.get("originalPrice") as string) : undefined,
    categoryId: formData.get("categoryId") as string,
    brandId: (formData.get("brandId") as string) || undefined,
    metaTitle: formData.get("metaTitle") as string,
    metaDescription: formData.get("metaDescription") as string,
    keywords: formData.get("keywords")
      ? (formData.get("keywords") as string).split(",").map((k) => k.trim())
      : [],
  };

  const validated = updateProductSchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: "Validation failed",
      errors: validated.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    const updateData: Record<string, unknown> = { ...validated.data };

    // Handle category relation
    if (validated.data.categoryId) {
      updateData.category = { connect: { id: validated.data.categoryId } };
      delete updateData.categoryId;
    }

    // Handle brand relation
    if (validated.data.brandId) {
      updateData.brand = { connect: { id: validated.data.brandId } };
      delete updateData.brandId;
    }

    await productRepository.update(id, updateData);

    await settingsRepository.createAuditLog({
      action: "UPDATE",
      entity: "Product",
      entityId: id,
      userId: session.user.id,
    });

    revalidatePath("/admin/products");
    revalidatePath("/products");

    return { success: true };
  } catch (error) {
    console.error("Update product error:", error);
    return { success: false, error: "Failed to update product" };
  }
}

export async function deleteProduct(id: string): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    await productRepository.delete(id);

    await settingsRepository.createAuditLog({
      action: "DELETE",
      entity: "Product",
      entityId: id,
      userId: session.user.id,
    });

    revalidatePath("/admin/products");
    revalidatePath("/products");

    return { success: true };
  } catch (error) {
    console.error("Delete product error:", error);
    return { success: false, error: "Failed to delete product" };
  }
}

export async function bulkUpdateProductStatus(
  ids: string[],
  status: string
): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    await productRepository.bulkUpdateStatus(ids, status);

    await settingsRepository.createAuditLog({
      action: "BULK_UPDATE",
      entity: "Product",
      entityId: ids.join(","),
      changes: { status },
      userId: session.user.id,
    });

    revalidatePath("/admin/products");
    revalidatePath("/products");

    return { success: true };
  } catch (error) {
    console.error("Bulk update error:", error);
    return { success: false, error: "Failed to update products" };
  }
}

// Add/update affiliate link for a product
export async function upsertAffiliateLink(
  productId: string,
  sourceId: string,
  data: {
    url: string;
    currentPrice?: number;
    originalPrice?: number;
    isAvailable?: boolean;
    externalId?: string;
  }
): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    await prisma.affiliateLink.upsert({
      where: { productId_sourceId: { productId, sourceId } },
      create: {
        url: data.url,
        currentPrice: data.currentPrice,
        originalPrice: data.originalPrice,
        isAvailable: data.isAvailable ?? true,
        externalId: data.externalId,
        product: { connect: { id: productId } },
        source: { connect: { id: sourceId } },
        lastSyncedAt: new Date(),
      },
      update: {
        url: data.url,
        currentPrice: data.currentPrice,
        originalPrice: data.originalPrice,
        isAvailable: data.isAvailable,
        externalId: data.externalId,
        lastSyncedAt: new Date(),
      },
    });

    revalidatePath(`/admin/products/${productId}`);

    return { success: true };
  } catch (error) {
    console.error("Upsert affiliate link error:", error);
    return { success: false, error: "Failed to update affiliate link" };
  }
}

// Add product images
export async function addProductImages(
  productId: string,
  images: { url: string; alt?: string; sortOrder?: number }[]
): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    await prisma.productImage.createMany({
      data: images.map((img) => ({
        url: img.url,
        alt: img.alt,
        sortOrder: img.sortOrder || 0,
        productId,
      })),
    });

    revalidatePath(`/admin/products/${productId}`);

    return { success: true };
  } catch (error) {
    console.error("Add product images error:", error);
    return { success: false, error: "Failed to add images" };
  }
}

// Add/update product specifications
export async function updateProductSpecifications(
  productId: string,
  specs: { name: string; value: string; group?: string; sortOrder?: number }[]
): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    // Replace all specs for the product
    await prisma.$transaction([
      prisma.productSpecification.deleteMany({ where: { productId } }),
      prisma.productSpecification.createMany({
        data: specs.map((spec) => ({
          name: spec.name,
          value: spec.value,
          group: spec.group,
          sortOrder: spec.sortOrder || 0,
          productId,
        })),
      }),
    ]);

    revalidatePath(`/admin/products/${productId}`);

    return { success: true };
  } catch (error) {
    console.error("Update specs error:", error);
    return { success: false, error: "Failed to update specifications" };
  }
}

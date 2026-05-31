"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import type { ActionResponse } from "@/types";
import { importProductRowSchema, importConfigSchema } from "@/validators/import.schema";
import type { ImportProductRow, ImportConfig } from "@/validators/import.schema";
import slugify from "slugify";
import { revalidatePath } from "next/cache";

export async function importProducts(
  rows: any[],
  config: ImportConfig
): Promise<ActionResponse<{ imported: number; skipped: number; errors: string[] }>> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  // Validate config
  const validatedConfig = importConfigSchema.safeParse(config);
  if (!validatedConfig.success) {
    return { success: false, error: "Invalid import configuration" };
  }

  const { skipDuplicates, defaultStatus, createMissingCategories, createMissingBrands } = validatedConfig.data;

  let imported = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (let idx = 0; idx < rows.length; idx++) {
    const rawRow = rows[idx];
    
    // Parse features and keywords if they are comma-separated strings
    if (typeof rawRow.features === "string") {
      rawRow.features = rawRow.features.split(",").map((f: string) => f.trim()).filter(Boolean);
    }
    if (typeof rawRow.keywords === "string") {
      rawRow.keywords = rawRow.keywords.split(",").map((k: string) => k.trim()).filter(Boolean);
    }

    const validatedRow = importProductRowSchema.safeParse(rawRow);
    if (!validatedRow.success) {
      errors.push(`Row ${idx + 1}: ${validatedRow.error.issues.map(e => `${e.path.join(".")}: ${e.message}`).join(", ")}`);
      continue;
    }

    const row = validatedRow.data;
    const slug = slugify(row.name, { lower: true, strict: true });

    try {
      // Check if product exists
      const existingProduct = await prisma.product.findUnique({
        where: { slug },
      });

      if (existingProduct) {
        if (skipDuplicates) {
          skipped++;
          continue;
        }
      }

      // 1. Resolve Category
      let category = await prisma.category.findFirst({
        where: {
          OR: [
            { name: { equals: row.category, mode: "insensitive" } },
            { slug: { equals: slugify(row.category, { lower: true, strict: true }) } }
          ]
        }
      });

      if (!category) {
        if (createMissingCategories) {
          const categorySlug = slugify(row.category, { lower: true, strict: true });
          category = await prisma.category.create({
            data: {
              name: row.category,
              slug: categorySlug,
              isActive: true,
            }
          });
        } else {
          errors.push(`Row ${idx + 1}: Category "${row.category}" does not exist and auto-create is disabled`);
          continue;
        }
      }

      // 2. Resolve Brand
      let brandId: string | undefined = undefined;
      if (row.brand) {
        let brand = await prisma.brand.findFirst({
          where: {
            OR: [
              { name: { equals: row.brand, mode: "insensitive" } },
              { slug: { equals: slugify(row.brand, { lower: true, strict: true }) } }
            ]
          }
        });

        if (!brand) {
          if (createMissingBrands) {
            const brandSlug = slugify(row.brand, { lower: true, strict: true });
            brand = await prisma.brand.create({
              data: {
                name: row.brand,
                slug: brandSlug,
                isActive: true,
              }
            });
            brandId = brand.id;
          } else {
            errors.push(`Row ${idx + 1}: Brand "${row.brand}" does not exist and auto-create is disabled`);
            continue;
          }
        } else {
          brandId = brand.id;
        }
      }

      // 3. Prepare features and keywords arrays
      const featuresArr = typeof row.features === "string" 
        ? (row.features as string).split(",").map(f => f.trim()).filter(Boolean)
        : (row.features || []);
      const keywordsArr = typeof row.keywords === "string"
        ? (row.keywords as string).split(",").map(k => k.trim()).filter(Boolean)
        : (row.keywords || []);

      // 4. Create Product
      const product = await prisma.product.create({
        data: {
          name: row.name,
          slug,
          description: row.description || null,
          shortDescription: row.shortDescription || null,
          features: featuresArr,
          status: (row.status || defaultStatus) as any,
          basePrice: row.basePrice || null,
          originalPrice: row.originalPrice || null,
          categoryId: category.id,
          brandId: brandId || null,
          metaTitle: row.metaTitle || row.name,
          metaDescription: row.metaDescription || row.shortDescription || null,
          keywords: keywordsArr,
        }
      });

      // 5. Create Image if provided
      if (row.imageUrl) {
        await prisma.productImage.create({
          data: {
            url: row.imageUrl,
            alt: row.name,
            productId: product.id,
            sortOrder: 0,
          }
        });
      }

      // 6. Create Affiliate Link if provided
      if (row.affiliateSource && row.affiliateUrl) {
        let source = await prisma.affiliateSource.findFirst({
          where: {
            OR: [
              { name: { equals: row.affiliateSource, mode: "insensitive" } },
              { slug: { equals: slugify(row.affiliateSource, { lower: true, strict: true }) } }
            ]
          }
        });

        if (!source) {
          // Auto create active source
          source = await prisma.affiliateSource.create({
            data: {
              name: row.affiliateSource,
              slug: slugify(row.affiliateSource, { lower: true, strict: true }),
              isActive: true,
            }
          });
        }

        await prisma.affiliateLink.create({
          data: {
            url: row.affiliateUrl,
            currentPrice: row.affiliatePrice || row.basePrice || null,
            productId: product.id,
            sourceId: source.id,
            isAvailable: true,
          }
        });
      }

      imported++;
    } catch (err: any) {
      console.error(`Error importing row ${idx + 1}:`, err);
      errors.push(`Row ${idx + 1}: Unexpected database error - ${err.message || err}`);
    }
  }

  // Revalidate paths
  revalidatePath("/admin/products");
  revalidatePath("/products");

  return {
    success: true,
    data: {
      imported,
      skipped,
      errors,
    }
  };
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { productRepository } from "@/repositories/product.repository";
import { categoryRepository } from "@/repositories/category.repository";
import { brandRepository } from "@/repositories/brand.repository";
import prisma from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";
import { ChevronRight } from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: PageProps) {
  const { id } = await params;

  const [product, categories, brands, sources] = await Promise.all([
    productRepository.findById(id),
    categoryRepository.findAllActive(),
    brandRepository.findMany(),
    prisma.affiliateSource.findMany({ where: { isActive: true } }),
  ]);

  if (!product) {
    notFound();
  }

  // Typecast or construct expected Form props from Prisma model relations
  const formProduct = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    shortDescription: product.shortDescription,
    features: product.features,
    status: product.status,
    isFeatured: product.isFeatured,
    isTrending: product.isTrending,
    basePrice: product.basePrice,
    originalPrice: product.originalPrice,
    categoryId: product.categoryId,
    brandId: product.brandId,
    metaTitle: product.metaTitle,
    metaDescription: product.metaDescription,
    keywords: product.keywords,
    specifications: product.specifications,
    affiliateLinks: product.affiliateLinks,
    images: product.images,
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
        <Link href="/admin" className="hover:text-indigo-650 transition-colors">Admin</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/admin/products" className="hover:text-indigo-650 transition-colors">Products</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold truncate max-w-[150px]">
          Edit {product.name}
        </span>
      </nav>

      {/* Header */}
      <div className="border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
          Edit Product: {product.name}
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Manage product details, build specifications sheets, attach store URLs/prices, and upload image slides
        </p>
      </div>

      {/* Form */}
      <ProductForm
        product={formProduct}
        categories={categories}
        brands={brands}
        sources={sources}
      />
    </div>
  );
}

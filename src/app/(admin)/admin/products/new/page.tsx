import Link from "next/link";
import { categoryRepository } from "@/repositories/category.repository";
import { brandRepository } from "@/repositories/brand.repository";
import { ProductForm } from "@/components/admin/product-form";
import { ChevronRight } from "lucide-react";

export default async function NewProductPage() {
  const [categories, brands] = await Promise.all([
    categoryRepository.findAllActive(),
    brandRepository.findMany(),
  ]);

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
        <Link href="/admin" className="hover:text-indigo-650 transition-colors">Admin</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/admin/products" className="hover:text-indigo-650 transition-colors">Products</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">New Product</span>
      </nav>

      {/* Header */}
      <div className="border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
          Create New Product
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Add a new product to the catalog. You can attach specifications, store links, and images after creation.
        </p>
      </div>

      {/* Form */}
      <ProductForm categories={categories} brands={brands} sources={[]} />
    </div>
  );
}

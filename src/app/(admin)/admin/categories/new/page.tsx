import Link from "next/link";
import { categoryRepository } from "@/repositories/category.repository";
import { CategoryForm } from "@/components/admin/category-form";
import { ChevronRight } from "lucide-react";

export default async function NewCategoryPage() {
  const activeCategories = await categoryRepository.findAllActive();

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
        <Link href="/admin" className="hover:text-indigo-650 transition-colors">Admin</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/admin/categories" className="hover:text-indigo-650 transition-colors">Categories</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">New Category</span>
      </nav>

      {/* Header */}
      <div className="border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
          Create New Category
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Add a new category to organize products in the comparison catalog
        </p>
      </div>

      {/* Form */}
      <CategoryForm parentCategories={activeCategories} />
    </div>
  );
}

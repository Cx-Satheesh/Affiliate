import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryRepository } from "@/repositories/category.repository";
import { CategoryForm } from "@/components/admin/category-form";
import { ChevronRight } from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCategoryPage({ params }: PageProps) {
  const { id } = await params;

  const [category, activeCategories] = await Promise.all([
    categoryRepository.findById(id),
    categoryRepository.findAllActive(),
  ]);

  if (!category) {
    notFound();
  }

  // Convert schema category type to match Form props expected type
  const formCategory = {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    image: category.image,
    icon: category.icon,
    parentId: category.parentId,
    sortOrder: category.sortOrder,
    isActive: category.isActive,
    metaTitle: category.metaTitle,
    metaDescription: category.metaDescription,
    keywords: category.keywords,
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
        <Link href="/admin" className="hover:text-indigo-650 transition-colors">Admin</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/admin/categories" className="hover:text-indigo-650 transition-colors">Categories</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold truncate max-w-[150px]">
          Edit {category.name}
        </span>
      </nav>

      {/* Header */}
      <div className="border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
          Edit Category: {category.name}
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Modify the category details, sort ordering, and meta tags
        </p>
      </div>

      {/* Form */}
      <CategoryForm category={formCategory} parentCategories={activeCategories} />
    </div>
  );
}

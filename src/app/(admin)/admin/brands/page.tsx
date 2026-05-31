import Link from "next/link";
import { brandRepository } from "@/repositories/brand.repository";
import { BrandListTable } from "@/components/admin/brand-list-table";
import { ChevronRight, Award } from "lucide-react";

export default async function AdminBrandsPage() {
  const brands = await brandRepository.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
        <Link href="/admin" className="hover:text-indigo-650 transition-colors">Admin</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Brands</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Award className="h-6 w-6 text-indigo-500" /> Brand Management
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Create, update, and manage product brands in the catalog
          </p>
        </div>
      </div>

      {/* List Table */}
      <BrandListTable initialBrands={brands} />
    </div>
  );
}

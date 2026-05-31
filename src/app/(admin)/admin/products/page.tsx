import Link from "next/link";
import prisma from "@/lib/prisma";
import { ProductListTable } from "@/components/admin/product-list-table";
import { ChevronRight, Package } from "lucide-react";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { name: true } },
      brand: { select: { name: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
    },
  });

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
        <Link href="/admin" className="hover:text-indigo-650 transition-colors">Admin</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Products</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Package className="h-6 w-6 text-indigo-500" /> Product Catalog Management
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Publish, edit, and audit products compared in the affiliate comparison indexes
          </p>
        </div>
      </div>

      {/* List Table */}
      <ProductListTable initialProducts={products} />
    </div>
  );
}

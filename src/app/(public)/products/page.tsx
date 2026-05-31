import Link from "next/link";
import { categoryRepository } from "@/repositories/category.repository";
import { productRepository } from "@/repositories/product.repository";
import { brandRepository } from "@/repositories/brand.repository";
import { ProductGrid } from "@/components/public/product-grid";
import { ChevronRight, ArrowUpDown, Filter, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Prisma } from "@prisma/client";

interface PageProps {
  searchParams: Promise<{
    sort?: string;
    category?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
    page?: string;
    filter?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const sParams = await searchParams;

  // Fetch filters data
  const [categories, brands] = await Promise.all([
    categoryRepository.findAllActive(),
    brandRepository.findMany(),
  ]);

  // Parse filters
  const page = sParams.page ? parseInt(sParams.page) : 1;
  const sort = sParams.sort || "newest";
  const catSlug = sParams.category;
  const brandSlug = sParams.brand;
  const filterType = sParams.filter; // featured, trending
  const minPrice = sParams.minPrice ? parseFloat(sParams.minPrice) : undefined;
  const maxPrice = sParams.maxPrice ? parseFloat(sParams.maxPrice) : undefined;

  // Build Prisma Where clause
  const where: Prisma.ProductWhereInput = {
    status: "PUBLISHED",
  };

  if (catSlug) {
    where.category = { slug: catSlug };
  }

  if (brandSlug) {
    where.brand = { slug: brandSlug };
  }

  if (filterType === "featured") {
    where.isFeatured = true;
  } else if (filterType === "trending") {
    where.isTrending = true;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.basePrice = {};
    if (minPrice !== undefined) where.basePrice.gte = minPrice;
    if (maxPrice !== undefined) where.basePrice.lte = maxPrice;
  }

  // Build Prisma Order By clause
  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
  if (sort === "price-asc") {
    orderBy = { basePrice: "asc" };
  } else if (sort === "price-desc") {
    orderBy = { basePrice: "desc" };
  } else if (sort === "rating") {
    orderBy = { avgRating: "desc" };
  }

  // Fetch products
  const { data: products, meta } = await productRepository.findMany({
    where,
    orderBy,
    page,
    limit: 12,
  });

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 mb-6 font-semibold overflow-x-auto whitespace-nowrap pb-2">
        <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">All Products</span>
      </nav>

      {/* Page Header */}
      <div className="space-y-3 mb-8 text-center md:text-left border-b border-zinc-150 dark:border-zinc-900 pb-6">
        <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-50">
          Compare & Shop Products
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-3xl leading-relaxed">
          Compare prices across top online retailers in India. Use the filters to find exactly what you are looking for at the absolute best price.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-900 pb-3">
              <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                <Filter className="h-4 w-4 text-indigo-500" /> Filters
              </span>
              <Link href="/products" className="text-xs font-semibold text-zinc-500 hover:text-indigo-600 flex items-center gap-1">
                <RotateCcw className="h-3 w-3" /> Reset
              </Link>
            </div>

            {/* Category Filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Category</label>
              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
                {categories
                  .filter((c) => !c.parentId) // Only top level for basic catalog filters
                  .map((c) => {
                    const isSelected = catSlug === c.slug;
                    return (
                      <Link
                        key={c.id}
                        href={`/products?${new URLSearchParams({
                          ...Object.fromEntries(
                            Object.entries(sParams).filter(([_, v]) => v !== undefined)
                          ),
                          category: isSelected ? "" : c.slug,
                          page: "1",
                        })}`}
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                          isSelected
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white dark:bg-zinc-990 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:border-zinc-350"
                        }`}
                      >
                        {c.name}
                      </Link>
                    );
                  })}
              </div>
            </div>

            {/* Brand Filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Brand</label>
              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
                {brands.map((b) => {
                  const isSelected = brandSlug === b.slug;
                  return (
                    <Link
                      key={b.id}
                      href={`/products?${new URLSearchParams({
                        ...Object.fromEntries(
                          Object.entries(sParams).filter(([_, v]) => v !== undefined)
                        ),
                        brand: isSelected ? "" : b.slug,
                        page: "1",
                      })}`}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                        isSelected
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:border-zinc-300"
                      }`}
                    >
                      {b.name}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Price Filter */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Price Range (₹)</label>
              <form action="" method="get" className="flex gap-2 items-center">
                {/* Keep existing params */}
                {Object.entries(sParams).map(
                  ([k, v]) =>
                    v &&
                    k !== "minPrice" &&
                    k !== "maxPrice" && (
                      <input key={k} type="hidden" name={k} value={v} />
                    )
                )}
                <input
                  type="number"
                  name="minPrice"
                  placeholder="Min"
                  defaultValue={sParams.minPrice || ""}
                  className="w-full h-8 px-2.5 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
                <span className="text-zinc-400 text-xs">-</span>
                <input
                  type="number"
                  name="maxPrice"
                  placeholder="Max"
                  defaultValue={sParams.maxPrice || ""}
                  className="w-full h-8 px-2.5 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
                <Button type="submit" size="sm" className="h-8 px-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold">
                  Go
                </Button>
              </form>
            </div>
          </div>
        </aside>

        {/* Product Grid and Sorting */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 shadow-sm text-sm">
            <span className="text-zinc-500 font-medium">Showing {products.length} of {meta.total} products</span>
            
            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-zinc-400" />
              <select
                onChange={(e) => {
                  const urlParams = new URLSearchParams({
                    ...Object.fromEntries(
                      Object.entries(sParams).filter(([_, v]) => v !== undefined)
                    ),
                    sort: e.target.value,
                    page: "1",
                  });
                  window.location.search = urlParams.toString();
                }}
                defaultValue={sort}
                className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg py-1 px-3.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold cursor-pointer text-zinc-700 dark:text-zinc-300"
              >
                <option value="newest">Sort: Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Rating: High to Low</option>
              </select>
            </div>
          </div>

          <ProductGrid products={products} />

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 pt-6">
              {Array.from({ length: meta.totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                const isCurrent = page === pageNum;
                const urlParams = new URLSearchParams({
                  ...Object.fromEntries(
                    Object.entries(sParams).filter(([_, v]) => v !== undefined)
                  ),
                  page: pageNum.toString(),
                });

                return (
                  <Link
                    key={pageNum}
                    href={`/products?${urlParams.toString()}`}
                    className={`h-9 w-9 flex items-center justify-center rounded-lg text-xs font-bold transition-colors ${
                      isCurrent
                        ? "bg-indigo-600 text-white"
                        : "bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50"
                    }`}
                  >
                    {pageNum}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

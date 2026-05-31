import Link from "next/link";
import { productRepository } from "@/repositories/product.repository";
import { ProductGrid } from "@/components/public/product-grid";
import { ChevronRight, Search } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

interface PageProps {
  searchParams: Promise<{
    q?: string;
  }>;
}

export default async function SearchPage({ searchParams }: PageProps) {
  const { q = "" } = await searchParams;
  const query = q.trim();

  // Search products
  const products = query.length >= 2 ? await productRepository.search(query, 24) : [];

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 mb-6 font-semibold overflow-x-auto whitespace-nowrap pb-2">
        <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Search</span>
      </nav>

      {/* Header */}
      <div className="space-y-2 mb-8 border-b border-zinc-150 dark:border-zinc-900 pb-6">
        <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-50">
          Search Results
        </h1>
        {query ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Showing results for &ldquo;<span className="text-indigo-600 dark:text-indigo-400 font-semibold">{query}</span>&rdquo;
          </p>
        ) : (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Enter a search term in the search bar above to begin.
          </p>
        )}
      </div>

      {query && products.length > 0 ? (
        <ProductGrid products={products} />
      ) : query ? (
        <EmptyState
          title="No results found"
          description={`We couldn't find any products matching "${query}". Try searching for something else, or check for typos.`}
          icon={Search}
          className="py-16"
        />
      ) : (
        <EmptyState
          title="Start searching"
          description="Use the search bar in the header to search for smartphones, laptops, electronics, clothes, and more."
          icon={Search}
          className="py-16"
        />
      )}
    </div>
  );
}

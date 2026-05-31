"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useComparison } from "@/hooks/use-comparison";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { GitCompare, Trash2, ExternalLink, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface FullProduct {
  id: string;
  name: string;
  slug: string;
  basePrice: number;
  originalPrice?: number;
  currency: string;
  category: { name: string };
  brand?: { name: string };
  images: { url: string }[];
  features: string[];
  specifications: { name: string; value: string; group?: string }[];
  affiliateLinks: {
    id: string;
    url: string;
    currentPrice: number;
    source: { name: string };
  }[];
}

export default function ComparePage() {
  const { items, removeItem, clearAll, count } = useComparison();
  const [products, setProducts] = useState<FullProduct[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (items.length === 0) {
      setProducts([]);
      return;
    }

    async function fetchDetails() {
      setLoading(true);
      try {
        const ids = items.map((i) => i.id).join(",");
        const res = await fetch(`/api/products/compare?ids=${ids}`);
        const data = await res.json();
        setProducts(data.products || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchDetails();
  }, [items]);

  if (count === 0) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 mb-6 font-semibold">
          <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-zinc-900 dark:text-zinc-300 font-bold">Compare</span>
        </nav>
        <EmptyState
          title="No products to compare"
          description="Your comparison list is currently empty. Browse our products and click the compare icon to add up to 4 items."
          icon={GitCompare}
          actionText="Browse Products"
          onAction={() => (window.location.href = "/products")}
          className="py-16"
        />
      </div>
    );
  }

  // Extract all unique specification names grouped by group
  const specGroups: Record<string, Set<string>> = {};
  products.forEach((product) => {
    product.specifications.forEach((spec) => {
      const groupName = spec.group || "General Specifications";
      if (!specGroups[groupName]) {
        specGroups[groupName] = new Set<string>();
      }
      specGroups[groupName].add(spec.name);
    });
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 mb-6 font-semibold">
        <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Compare</span>
      </nav>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 border-b border-zinc-150 dark:border-zinc-900 pb-6">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-50">
            Compare Products
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Comparing {count} of 4 products side-by-side
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={clearAll}
          className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/20"
        >
          <Trash2 className="h-4 w-4 mr-2" /> Clear All
        </Button>
      </div>

      {loading ? (
        <div className="py-24">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm bg-white dark:bg-zinc-950 max-w-full overflow-x-auto">
          <Table className="min-w-[800px] lg:w-full table-fixed">
            <TableHeader className="bg-zinc-50 dark:bg-zinc-900/50">
              <TableRow>
                <TableHead className="w-1/5 font-bold">Features</TableHead>
                {products.map((product) => (
                  <TableHead key={product.id} className="w-1/4 align-top p-4 relative group">
                    <button
                      onClick={() => removeItem(product.id)}
                      className="absolute top-2 right-2 p-1.5 rounded-full hover:bg-red-50 hover:text-red-600 text-zinc-400 dark:hover:bg-red-950/30 transition-colors"
                      title="Remove product"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <div className="flex flex-col gap-3 pt-3">
                      <div className="relative h-28 w-full bg-white dark:bg-zinc-950 rounded-lg overflow-hidden flex items-center justify-center border border-zinc-200 dark:border-zinc-800">
                        <Image
                          src={product.images[0]?.url || "/placeholder-product.png"}
                          alt={product.name}
                          fill
                          className="object-contain p-2"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] font-extrabold uppercase text-indigo-600 dark:text-indigo-400">
                          {product.brand?.name}
                        </span>
                        <h3 className="font-bold text-xs text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug">
                          {product.name}
                        </h3>
                      </div>
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* Price row */}
              <TableRow className="bg-zinc-50/30 dark:bg-zinc-900/10">
                <TableCell className="font-bold text-sm">Best Price</TableCell>
                {products.map((product) => {
                  const lowest = product.affiliateLinks[0]?.currentPrice
                    ? Number(product.affiliateLinks[0].currentPrice)
                    : Number(product.basePrice);
                  return (
                    <TableCell key={product.id} className="font-bold text-sm text-indigo-600 dark:text-indigo-400">
                      ₹{lowest.toLocaleString("en-IN")}
                      <div className="text-[10px] text-zinc-400 font-medium mt-0.5">
                        at {product.affiliateLinks[0]?.source.name || "stores"}
                      </div>
                    </TableCell>
                  );
                })}
              </TableRow>

              {/* Buying options */}
              <TableRow>
                <TableCell className="font-bold text-sm">Buy Link</TableCell>
                {products.map((product) => (
                  <TableCell key={product.id}>
                    {product.affiliateLinks[0] ? (
                      <a
                        href={`/api/clicks?linkId=${product.affiliateLinks[0].id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button size="sm" className="w-full text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center justify-center gap-1">
                          Buy Now
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </a>
                    ) : (
                      <Button size="sm" disabled className="w-full text-xs rounded-lg">
                        Out of stock
                      </Button>
                    )}
                  </TableCell>
                ))}
              </TableRow>

              {/* Specifications groups */}
              {Object.entries(specGroups).map(([groupName, specNames]) => (
                <>
                  {/* Group header row */}
                  <TableRow key={groupName} className="bg-zinc-100/50 dark:bg-zinc-900/60">
                    <TableCell colSpan={products.length + 1} className="font-bold text-xs uppercase tracking-wider text-indigo-600 dark:text-indigo-400 py-2">
                      {groupName}
                    </TableCell>
                  </TableRow>

                  {/* Spec names rows */}
                  {Array.from(specNames).map((specName) => (
                    <TableRow key={specName} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20">
                      <TableCell className="text-zinc-450 dark:text-zinc-500 font-semibold text-xs py-2.5">
                        {specName}
                      </TableCell>
                      {products.map((product) => {
                        const specValue = product.specifications.find(
                          (s) => s.group === (groupName === "General Specifications" ? null : groupName) && s.name === specName
                        )?.value || "-";
                        return (
                          <TableCell key={product.id} className="text-xs text-zinc-800 dark:text-zinc-200 py-2.5 leading-relaxed">
                            {specValue}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

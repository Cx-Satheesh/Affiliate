"use client";

import Link from "next/link";
import Image from "next/image";
import { GitCompare, Star, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useComparison } from "@/hooks/use-comparison";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    basePrice: any; // Decimal type from Prisma
    originalPrice: any;
    currency: string;
    isFeatured?: boolean;
    isTrending?: boolean;
    avgRating?: number | null;
    category: {
      name: string;
    };
    brand?: {
      name: string;
      logo?: string | null;
    } | null;
    images: {
      url: string;
      alt?: string | null;
    }[];
    affiliateLinks: {
      id: string;
      url: string;
      currentPrice: any;
      source: {
        name: string;
        logo?: string | null;
      };
    }[];
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem, removeItem, isInComparison, isFull } = useComparison();
  const isCompared = isInComparison(product.id);

  const mainImage = product.images[0]?.url || "/placeholder-product.png";
  const hasMainImage = Boolean(product.images[0]?.url?.trim());
  const displayPrice = product.basePrice ? Number(product.basePrice) : 0;
  const originalPrice = product.originalPrice ? Number(product.originalPrice) : 0;
  const discount = originalPrice > displayPrice
    ? Math.round(((originalPrice - displayPrice) / originalPrice) * 100)
    : 0;

  const handleCompareToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isCompared) {
      removeItem(product.id);
      toast.success("Removed from comparison list");
    } else {
      if (isFull) {
        toast.warning("Comparison list is full (max 4 products)");
        return;
      }
      addItem({
        id: product.id,
        name: product.name,
        slug: product.slug,
        image: mainImage,
        price: displayPrice,
      });
      toast.success("Added to comparison list");
    }
  };

  return (
    <Card className="group overflow-hidden rounded-xl border border-cyan-900/35 bg-[#081d29] hover:shadow-xl hover:shadow-cyan-950/20 transition-all duration-300 flex flex-col h-full">
      <Link href={`/products/${product.slug}`} className="block relative aspect-[4/3] bg-[#0a2231] overflow-hidden flex-shrink-0">
        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
          {product.isFeatured && (
            <Badge className="bg-cyan-500 hover:bg-cyan-400 text-[#03202c] border-none rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
              Featured
            </Badge>
          )}
          {product.isTrending && (
            <Badge className="bg-amber-500 hover:bg-amber-600 text-white border-none rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
              Trending
            </Badge>
          )}
          {discount > 0 && (
            <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white border-none rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
              {discount}% OFF
            </Badge>
          )}
        </div>

        {/* Compare Trigger Button */}
        <button
          onClick={handleCompareToggle}
          className={`absolute top-3 right-3 z-10 p-2 rounded-full shadow-md backdrop-blur-md transition-all duration-200 ${
            isCompared
                ? "bg-cyan-500 text-[#03202c] hover:bg-cyan-400"
                : "bg-[#0f2a37]/80 text-zinc-200 hover:bg-[#123344] hover:scale-105"
          }`}
          title={isCompared ? "Remove from comparison" : "Add to comparison"}
        >
          <GitCompare className="h-4 w-4" />
        </button>

        {/* Product Image */}
        {hasMainImage ? (
          <Image
            src={mainImage}
            alt={product.images[0]?.alt || product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-contain p-5 text-transparent group-hover:scale-105 transition-transform duration-500"
            priority={false}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-20 w-20 rounded-2xl bg-white/70 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-500 dark:text-zinc-300 text-xl font-semibold">
              {(product.brand?.name || product.name).charAt(0).toUpperCase()}
            </div>
          </div>
        )}
      </Link>

      <CardContent className="p-4 flex-1 flex flex-col">
        <div className="space-y-2 min-h-[104px]">
          {/* Brand & Category */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {product.brand?.name || "Brand"}
            </span>
            <span className="text-xs text-zinc-400 dark:text-zinc-500">{product.category.name}</span>
          </div>

          {/* Title */}
          <Link href={`/products/${product.slug}`} className="block group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            <h3 className="text-sm font-semibold leading-snug text-zinc-100 line-clamp-2 min-h-[44px]">
              {product.name}
            </h3>
          </Link>

          {/* Ratings */}
          <div className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              {product.avgRating ? product.avgRating.toFixed(1) : "4.5"}
            </span>
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500">(120)</span>
          </div>
        </div>

        {/* Price and Outbound Source list */}
        <div className="mt-auto pt-4 border-t border-zinc-100 dark:border-zinc-900 space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-zinc-100">
              ₹{displayPrice.toLocaleString("en-IN")}
            </span>
            {originalPrice > displayPrice && (
              <span className="text-xs text-zinc-400 dark:text-zinc-500 line-through">
                ₹{originalPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          {/* Store count & logos */}
          <div className="flex items-center justify-between text-xs text-zinc-400 dark:text-zinc-500">
            <span>Available at {product.affiliateLinks.length} stores</span>
            <div className="flex -space-x-1.5 overflow-hidden">
              {product.affiliateLinks.slice(0, 3).map((link) => (
                <div
                  key={link.id}
                  className="inline-block h-5 w-5 rounded-full ring-2 ring-white dark:ring-zinc-950 bg-zinc-100 dark:bg-zinc-800 overflow-hidden flex-shrink-0 relative border border-zinc-200 dark:border-zinc-800"
                  title={link.source.name}
                >
                  <span className="text-[8px] font-bold flex items-center justify-center h-full w-full">
                    {link.source.name[0]}
                  </span>
                </div>
              ))}
              {product.affiliateLinks.length > 3 && (
                <div className="inline-block h-5 w-5 rounded-full ring-2 ring-white dark:ring-zinc-950 bg-zinc-200 dark:bg-zinc-800 text-[8px] font-bold text-zinc-500 flex items-center justify-center">
                  +{product.affiliateLinks.length - 3}
                </div>
              )}
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="grid grid-cols-2 gap-2 mt-2">
            <Link href={`/products/${product.slug}`} className="w-full">
              <Button variant="outline" size="sm" className="w-full text-xs font-semibold rounded-lg h-9 whitespace-nowrap">
                Compare Prices
              </Button>
            </Link>
            {product.affiliateLinks[0] ? (
              <a
                href={`/api/clicks?linkId=${product.affiliateLinks[0].id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <Button size="sm" className="w-full text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-[#03202c] rounded-lg h-9 flex items-center justify-center gap-1 shadow-sm whitespace-nowrap">
                  Buy Now
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </a>
            ) : (
              <Button size="sm" disabled className="w-full text-xs font-semibold rounded-lg h-9">
                Out of Stock
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

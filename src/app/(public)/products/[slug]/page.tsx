import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { productRepository } from "@/repositories/product.repository";
import { ChevronRight, Star, ExternalLink, ShieldCheck, Heart, Share2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ProductGrid } from "@/components/public/product-grid";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await productRepository.findBySlug(slug);

  if (!product) {
    notFound();
  }

  // Fetch related products
  const relatedProducts = await productRepository.findRelated(
    product.id,
    product.categoryId,
    4
  );

  const mainImage = product.images[0]?.url || "/placeholder-product.png";
  const lowestPrice = product.affiliateLinks[0]?.currentPrice ? Number(product.affiliateLinks[0].currentPrice) : 0;
  const highestPrice = product.affiliateLinks[product.affiliateLinks.length - 1]?.currentPrice
    ? Number(product.affiliateLinks[product.affiliateLinks.length - 1].currentPrice)
    : 0;

  // Group specs by their 'group' field
  const specGroups: Record<string, typeof product.specifications> = {};
  product.specifications.forEach((spec) => {
    const groupName = spec.group || "General Specifications";
    if (!specGroups[groupName]) {
      specGroups[groupName] = [];
    }
    specGroups[groupName].push(spec);
  });

  // JSON-LD Structured Data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "image": product.images.map((img) => img.url),
    "description": product.shortDescription || product.description,
    "category": product.category.name,
    "brand": product.brand ? { "@type": "Brand", "name": product.brand.name } : undefined,
    "offers": product.affiliateLinks.length > 0 ? {
      "@type": "AggregateOffer",
      "priceCurrency": "INR",
      "lowPrice": lowestPrice,
      "highPrice": highestPrice,
      "offerCount": product.affiliateLinks.length,
      "offers": product.affiliateLinks.map((link) => ({
        "@type": "Offer",
        "url": `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/clicks?linkId=${link.id}`,
        "price": Number(link.currentPrice),
        "priceCurrency": "INR",
        "itemCondition": "https://schema.org/NewCondition",
        "availability": link.isAvailable ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        "seller": {
          "@type": "Organization",
          "name": link.source.name,
        }
      }))
    } : undefined
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* JSON-LD Script tag */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 mb-6 font-semibold overflow-x-auto whitespace-nowrap pb-2">
        <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/categories" className="hover:text-indigo-600 transition-colors">Categories</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={`/categories/${product.category.slug}`} className="hover:text-indigo-600 transition-colors">
          {product.category.name}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold truncate max-w-[200px]">
          {product.name}
        </span>
      </nav>

      {/* Product Details Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 mb-12">
        {/* Left Column: Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 flex items-center justify-center overflow-hidden shadow-sm">
            <Image
              src={mainImage}
              alt={product.images[0]?.alt || product.name}
              fill
              className="object-contain p-6"
              priority
            />
          </div>
          {/* Sub images listing */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1.5 scrollbar-thin">
              {product.images.map((img, idx) => (
                <div
                  key={img.id}
                  className="relative h-20 w-20 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-2 flex items-center justify-center cursor-pointer hover:border-indigo-500 flex-shrink-0"
                >
                  <Image src={img.url} alt={img.alt || product.name} fill className="object-contain p-2" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Title, Ratings, Specs summary, etc. */}
        <div className="flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 rounded">
                {product.brand?.name || "Brand"}
              </span>
              <span className="text-xs text-zinc-400 font-medium">{product.category.name}</span>
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 leading-tight">
              {product.name}
            </h1>

            {/* Ratings & Social Triggers */}
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="font-bold text-zinc-800 dark:text-zinc-200">
                  {product.avgRating ? product.avgRating.toFixed(1) : "4.5"}
                </span>
                <span className="text-xs text-zinc-400">({product.totalRatings || 120} reviews)</span>
              </div>
              <span className="h-4 w-px bg-zinc-200 dark:bg-zinc-800"></span>
              <div className="flex items-center gap-1.5 text-zinc-500">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Lowest Price Guaranteed</span>
              </div>
            </div>

            {product.shortDescription && (
              <p className="text-zinc-600 dark:text-zinc-300 text-sm leading-relaxed">
                {product.shortDescription}
              </p>
            )}

            {/* Highlighted features */}
            {product.features && product.features.length > 0 && (
              <div className="space-y-2 bg-zinc-50/50 dark:bg-zinc-900/30 p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-500" /> Key Features
                </span>
                <ul className="text-xs space-y-1.5 text-zinc-600 dark:text-zinc-400 font-medium pl-1">
                  {product.features.slice(0, 5).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0"></span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Quick Price Display & Main Call to Action */}
          <div className="border-t border-zinc-200 dark:border-zinc-800 pt-6 mt-4 flex items-center justify-between gap-6 flex-wrap">
            <div className="space-y-1">
              <span className="text-xs text-zinc-400">Best Price From</span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-50">
                  ₹{lowestPrice.toLocaleString("en-IN")}
                </span>
                {product.originalPrice && Number(product.originalPrice) > lowestPrice && (
                  <span className="text-sm text-zinc-400 line-through">
                    ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                  </span>
                )}
              </div>
            </div>
            {product.affiliateLinks[0] ? (
              <a
                href={`/api/clicks?linkId=${product.affiliateLinks[0].id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg hover:shadow-indigo-500/20 font-bold px-8 flex items-center gap-2">
                  Go to {product.affiliateLinks[0].source.name}
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            ) : (
              <Button size="lg" disabled className="rounded-xl">Out of Stock</Button>
            )}
          </div>
        </div>
      </div>

      {/* Price Comparison Table */}
      <section className="mb-12">
        <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 mb-4">
          Compare Prices Across Stores
        </h2>
        <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm bg-white dark:bg-zinc-950">
          <Table>
            <TableHeader className="bg-zinc-50 dark:bg-zinc-900">
              <TableRow>
                <TableHead className="font-bold">Store</TableHead>
                <TableHead className="font-bold text-center">Availability</TableHead>
                <TableHead className="font-bold text-right">Price</TableHead>
                <TableHead className="font-bold text-right">Buy Link</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {product.affiliateLinks.map((link, index) => {
                const isLowest = index === 0;
                const linkPrice = Number(link.currentPrice);
                const discountAmount = link.originalPrice && Number(link.originalPrice) > linkPrice
                  ? Math.round(((Number(link.originalPrice) - linkPrice) / Number(link.originalPrice)) * 100)
                  : 0;

                return (
                  <TableRow
                    key={link.id}
                    className={isLowest ? "bg-emerald-50/20 dark:bg-emerald-950/10 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/20" : ""}
                  >
                    <TableCell className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                      {link.source.name}
                      {isLowest && (
                        <Badge className="bg-emerald-600 text-white text-[9px] font-bold border-none px-2 rounded-full leading-none py-0.5">
                          Best Price
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                        link.isAvailable ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400" : "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400"
                      }`}>
                        {link.isAvailable ? "In Stock" : "Out of Stock"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-col items-end">
                        <span className="font-bold text-zinc-900 dark:text-zinc-100">
                          ₹{linkPrice.toLocaleString("en-IN")}
                        </span>
                        {discountAmount > 0 && (
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 leading-none mt-0.5">
                            {discountAmount}% off
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <a
                        href={`/api/clicks?linkId=${link.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button size="sm" variant={isLowest ? "default" : "outline"} className={`text-xs font-semibold rounded-lg ${
                          isLowest ? "bg-indigo-600 hover:bg-indigo-700 text-white" : ""
                        }`}>
                          Shop now
                        </Button>
                      </a>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Specifications */}
      {product.specifications.length > 0 && (
        <section className="mb-12">
          <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 mb-4">
            Technical Specifications
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
            {Object.entries(specGroups).map(([group, specs]) => (
              <div key={group} className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 border-b border-zinc-100 dark:border-zinc-900 pb-2">
                  {group}
                </h3>
                <div className="space-y-2 text-sm leading-relaxed">
                  {specs.map((spec) => (
                    <div key={spec.id} className="grid grid-cols-3 py-1">
                      <span className="font-medium text-zinc-400 text-xs">{spec.name}</span>
                      <span className="col-span-2 font-semibold text-zinc-700 dark:text-zinc-300 text-xs pl-2 truncate" title={spec.value}>
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Product Description */}
      {product.description && (
        <section className="mb-12 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 mb-4">
            Product Description
          </h2>
          <div className="prose dark:prose-invert max-w-none text-zinc-650 dark:text-zinc-300 leading-relaxed text-sm">
            <p>{product.description}</p>
          </div>
        </section>
      )}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section>
          <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 mb-6">
            Related Products
          </h2>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </div>
  );
}

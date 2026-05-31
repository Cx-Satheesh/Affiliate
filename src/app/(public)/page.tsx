import Link from "next/link";
import Image from "next/image";
import {
  Laptop,
  Shirt,
  Home,
  Dumbbell,
  BookOpen,
  Heart,
  Gamepad2,
  Car,
  ChevronRight,
  TrendingUp,
  Award,
  Clock,
  BookOpenCheck,
  CheckCircle2
} from "lucide-react";
import { categoryRepository } from "@/repositories/category.repository";
import { productRepository } from "@/repositories/product.repository";
import prisma from "@/lib/prisma";
import { ProductGrid } from "@/components/public/product-grid";
import { Button } from "@/components/ui/button";

const iconMap: Record<string, any> = {
  Laptop,
  Shirt,
  Home,
  Dumbbell,
  BookOpen,
  Heart,
  Gamepad2,
  Car,
};

export default async function HomePage() {
  // Fetch home page data in parallel
  const [categories, featuredProducts, trendingProducts, recentProducts, blogPosts] = await Promise.all([
    categoryRepository.findTopLevel(),
    productRepository.findFeatured(4),
    productRepository.findTrending(4),
    productRepository.findRecent(4),
    prisma.blogPost.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      take: 3,
      include: { category: true },
    }),
  ]);

  return (
    <div className="flex flex-col gap-16 pb-16 bg-gradient-to-b from-[#03121c] via-[#041723] to-[#021018] text-zinc-100">
      {/* 1. Hero Section */}
      <section className="relative bg-gradient-to-br from-[#031826] via-[#052a38] to-[#0a4b52] text-white overflow-hidden py-20 md:py-28 px-4 border-b border-cyan-900/40">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(45,212,191,0.25),transparent_50%)]"></div>
        <div className="container mx-auto max-w-5xl text-center relative z-10 flex flex-col items-center gap-6">
          <Badge className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/30 px-3.5 py-1 rounded-full text-xs font-semibold tracking-wide uppercase">
            🚀 India&apos;s Smartest Price Comparison Engine
          </Badge>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight max-w-4xl text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-amber-100">
            Compare Prices. Save Money. Shop Smarter.
          </h1>
          <p className="text-lg md:text-xl text-zinc-200/90 max-w-2xl font-light leading-relaxed">
            Compare prices across Amazon, Flipkart, Myntra, Ajio, Croma, and Vijay Sales instantly. Never overpay again.
          </p>

          {/* Trusted Stores Banner */}
          <div className="mt-8 flex flex-col items-center gap-3">
            <span className="text-xs uppercase tracking-wider text-cyan-300 font-bold">Compare prices from</span>
            <div className="flex flex-wrap justify-center items-center gap-6 md:gap-8 opacity-65 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-300">
              <span className="text-base font-bold tracking-wider">AMAZON</span>
              <span className="text-base font-bold tracking-wider">FLIPKART</span>
              <span className="text-base font-bold tracking-wider">MYNTRA</span>
              <span className="text-base font-bold tracking-wider">AJIO</span>
              <span className="text-base font-bold tracking-wider">CROMA</span>
              <span className="text-base font-bold tracking-wider">VIJAY SALES</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Popular Categories */}
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-50 flex items-center gap-2">
              Browse Categories
            </h2>
            <p className="text-sm text-zinc-400">Discover handpicked deals in popular categories</p>
          </div>
          <Link href="/categories" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200 flex items-center gap-1">
            All Categories <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {categories.map((cat) => {
            const IconComponent = iconMap[cat.icon || ""] || Laptop;
            return (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group flex flex-col items-center text-center p-4 bg-[#081d29] border border-cyan-900/35 rounded-xl hover:shadow-lg hover:border-cyan-500/60 transition-all duration-300"
              >
                <div className="h-12 w-12 rounded-full bg-cyan-950/50 text-cyan-300 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                  <IconComponent className="h-6 w-6" />
                </div>
                <span className="text-xs font-semibold text-zinc-100 group-hover:text-cyan-300 transition-colors line-clamp-1">
                  {cat.name}
                </span>
                <span className="text-[10px] text-zinc-500 mt-0.5">
                  {cat._count.products} products
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Deals */}
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-950/50 text-cyan-300">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-50">Featured Deals</h2>
              <p className="text-sm text-zinc-400">Curated products with high ratings and best prices</p>
            </div>
          </div>
          <Link href="/products?filter=featured" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200 flex items-center gap-1">
            View All <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <ProductGrid products={featuredProducts} />
      </section>

      {/* 4. Trending Now */}
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-500">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-50">Trending Now</h2>
              <p className="text-sm text-zinc-400">Most popular products compared by users today</p>
            </div>
          </div>
          <Link href="/products?filter=trending" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200 flex items-center gap-1">
            View All <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <ProductGrid products={trendingProducts} />
      </section>

      {/* 5. How It Works Info Section */}
      <section className="bg-[#061926] border-y border-cyan-900/35 py-16">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-center mb-12 text-zinc-50">
            Why Compare Prices With Us?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center gap-3">
              <div className="h-12 w-12 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-lg text-zinc-100">100% Unbiased Pricing</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                We compare prices from leading retailers directly. No hidden fees or sponsored price manipulations.
              </p>
            </div>
            <div className="flex flex-col items-center text-center gap-3">
              <div className="h-12 w-12 rounded-full bg-cyan-950/50 text-cyan-300 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-lg text-zinc-100">Daily Deal Sync</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Our platform synchronizes deals daily across stores to guarantee you find active discounts and promotions.
              </p>
            </div>
            <div className="flex flex-col items-center text-center gap-3">
              <div className="h-12 w-12 rounded-full bg-amber-950/40 text-amber-300 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-lg text-zinc-100">Outbound Click Tracking</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Clean and fast affiliate redirects to retailers. Just click, buy, and save instantly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Recently Added */}
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-950/40 text-cyan-200">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-50">Recently Added</h2>
              <p className="text-sm text-zinc-400">Newly imported items and reviews</p>
            </div>
          </div>
          <Link href="/products" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200 flex items-center gap-1">
            View All <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <ProductGrid products={recentProducts} />
      </section>

      {/* 7. Latest Blog Posts */}
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-950/40 text-emerald-300">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-50">Shopping Guides & Blogs</h2>
              <p className="text-sm text-zinc-400">Expert recommendations, reviews, and buying tips</p>
            </div>
          </div>
          <Link href="/blog" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200 flex items-center gap-1">
            All Articles <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogPosts.map((post) => (
            <article
              key={post.id}
              className="flex flex-col bg-[#081d29] border border-cyan-900/35 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
            >
              <div className="aspect-video bg-[#0a2231] flex items-center justify-center text-zinc-400 font-bold relative">
                {post.coverImage ? (
                  <Image src={post.coverImage} alt={post.title} fill className="object-cover" />
                ) : (
                  <span>AFFILIATEPRO GUIDE</span>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 px-2 py-0.5 rounded bg-cyan-950/50">
                      {post.category?.name || "General"}
                    </span>
                    <span className="text-xs text-zinc-400">
                      {new Date(post.publishedAt || post.createdAt).toLocaleDateString("en-IN", {
                        month: "short",
                        day: "numeric",
                        year: "numeric"
                      })}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg text-zinc-100 line-clamp-2 hover:text-cyan-300 transition-colors">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h3>
                  <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
                <Link href={`/blog/${post.slug}`}>
                  <Button variant="ghost" size="sm" className="p-0 text-cyan-300 hover:text-cyan-200 flex items-center gap-1 text-xs">
                    Read Full Guide <ChevronRight className="h-3 w-3" />
                  </Button>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

// Inline custom badge or we can import from shadcn
function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center border font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className}`}>
      {children}
    </span>
  );
}

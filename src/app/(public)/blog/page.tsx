import Link from "next/link";
import Image from "next/image";
import { blogRepository } from "@/repositories/blog.repository";
import { ChevronRight, Calendar, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";

interface PageProps {
  searchParams: Promise<{
    page?: string;
  }>;
}

export default async function BlogPage({ searchParams }: PageProps) {
  const sParams = await searchParams;
  const page = sParams.page ? parseInt(sParams.page) : 1;

  const { data: posts, meta } = await blogRepository.findMany({
    where: { status: "PUBLISHED" },
    page,
    limit: 9,
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 mb-6 font-semibold">
        <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Blog</span>
      </nav>

      {/* Header */}
      <div className="space-y-3 mb-8 border-b border-zinc-150 dark:border-zinc-900 pb-6 text-center md:text-left">
        <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-50">
          Shopping Guides & Buying Tips
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-2xl leading-relaxed">
          Expert recommendations, buying guides, and comparative reviews to help you make informed purchase decisions and save more on your shopping.
        </p>
      </div>

      {posts.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 h-full"
              >
                <div className="aspect-video bg-zinc-150 dark:bg-zinc-900 flex items-center justify-center text-zinc-400 font-bold relative flex-shrink-0">
                  {post.coverImage ? (
                    <Image src={post.coverImage} alt={post.title} fill className="object-cover" />
                  ) : (
                    <span>AFFILIATEPRO GUIDE</span>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40">
                        {post.blogCategory?.name || post.category?.name || "Shopping"}
                      </span>
                      <span className="text-zinc-400 flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(post.publishedAt || post.createdAt).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100 line-clamp-2 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                      <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                  <Link href={`/blog/${post.slug}`} className="mt-auto">
                    <Button variant="ghost" size="sm" className="p-0 text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 flex items-center gap-1 text-xs">
                      Read full article <ChevronRight className="h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 pt-8">
              {Array.from({ length: meta.totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                const isCurrent = page === pageNum;

                return (
                  <Link
                    key={pageNum}
                    href={`/blog?page=${pageNum}`}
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
        </>
      ) : (
        <EmptyState
          title="No articles found"
          description="We haven't published any articles yet. Please check back later for more updates."
          icon={BookOpen}
          className="py-16"
        />
      )}
    </div>
  );
}

import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { blogRepository } from "@/repositories/blog.repository";
import prisma from "@/lib/prisma";
import { ChevronRight, Calendar, User, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PageProps {
  params: Promise<{ slug: string }>;
}

// A simple utility to render markdown strings to JSX
function renderMarkdown(content: string) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let currentList: string[] = [];
  let inTable = false;
  let tableHeaders: string[] = [];
  let tableRows: string[][] = [];

  const flushList = (key: number) => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`ul-${key}`} className="list-disc pl-6 my-4 space-y-2 text-zinc-700 dark:text-zinc-350 text-sm">
          {currentList.map((item, idx) => (
            <li key={`li-${idx}`}>{item}</li>
          ))}
        </ul>
      );
      currentList = [];
    }
  };

  const flushTable = (key: number) => {
    if (inTable && (tableHeaders.length > 0 || tableRows.length > 0)) {
      elements.push(
        <div key={`table-wrapper-${key}`} className="my-6 overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-xl">
          <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800 text-left text-xs leading-normal">
            <thead className="bg-zinc-50 dark:bg-zinc-900/60">
              <tr>
                {tableHeaders.map((h, idx) => (
                  <th key={`th-${idx}`} className="px-4 py-3 font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-zinc-950">
              {tableRows.map((row, rowIdx) => (
                <tr key={`tr-${rowIdx}`} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20">
                  {row.map((cell, cellIdx) => (
                    <td key={`td-${cellIdx}`} className="px-4 py-3 text-zinc-750 dark:text-zinc-300 font-medium">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      inTable = false;
      tableHeaders = [];
      tableRows = [];
    }
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    // Check table rows
    if (trimmed.startsWith("|")) {
      flushList(index);
      inTable = true;
      const cells = trimmed
        .split("|")
        .map((c) => c.trim())
        .filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);

      if (trimmed.includes("---")) {
        // Table divider, skip
        return;
      }

      if (tableHeaders.length === 0) {
        tableHeaders = cells;
      } else {
        tableRows.push(cells);
      }
      return;
    } else {
      flushTable(index);
    }

    // Headings
    if (trimmed.startsWith("# ")) {
      flushList(index);
      elements.push(
        <h1 key={index} className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-8 mb-4">
          {trimmed.substring(2)}
        </h1>
      );
    } else if (trimmed.startsWith("## ")) {
      flushList(index);
      elements.push(
        <h2 key={index} className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mt-6 mb-3 border-b border-zinc-100 dark:border-zinc-900 pb-2">
          {trimmed.substring(3)}
        </h2>
      );
    } else if (trimmed.startsWith("### ")) {
      flushList(index);
      elements.push(
        <h3 key={index} className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mt-4 mb-2">
          {trimmed.substring(4)}
        </h3>
      );
    }
    // Bullet list
    else if (trimmed.startsWith("- ")) {
      currentList.push(trimmed.substring(2));
    }
    // Empty line
    else if (trimmed === "") {
      flushList(index);
    }
    // Standard paragraph
    else {
      flushList(index);
      elements.push(
        <p key={index} className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 my-4 text-justify">
          {trimmed}
        </p>
      );
    }
  });

  // Final flush
  flushList(lines.length);
  flushTable(lines.length);

  return elements;
}

export default async function BlogPostDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await blogRepository.findBySlug(slug);

  if (!post) {
    notFound();
  }

  // Fetch recent posts for recommendation sidebar
  const recentPosts = await prisma.blogPost.findMany({
    where: {
      status: "PUBLISHED",
      id: { not: post.id },
    },
    orderBy: { publishedAt: "desc" },
    take: 4,
    select: { id: true, title: true, slug: true, coverImage: true, publishedAt: true },
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 mb-6 font-semibold overflow-x-auto whitespace-nowrap pb-2">
        <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/blog" className="hover:text-indigo-600 transition-colors">Blog</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold truncate max-w-[200px]">
          {post.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Blog Content */}
        <article className="lg:col-span-2 space-y-6">
          {/* Metadata banner */}
          <div className="space-y-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded bg-indigo-50 dark:bg-indigo-950/40 inline-block">
              {post.blogCategory?.name || post.category?.name || "Shopping Guide"}
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-50 leading-tight">
              {post.title}
            </h1>
            <div className="flex items-center gap-4 text-xs text-zinc-400 font-medium">
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {new Date(post.publishedAt || post.createdAt).toLocaleDateString("en-IN", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <span className="flex items-center gap-1">
                <User className="h-4 w-4" />
                By Admin Creator
              </span>
            </div>
          </div>

          {/* Featured Image */}
          <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex items-center justify-center text-zinc-400 font-extrabold shadow-sm">
            {post.coverImage ? (
              <Image src={post.coverImage} alt={post.title} fill className="object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-2">
                <BookOpen className="h-10 w-10 text-zinc-300" />
                <span className="text-xs uppercase tracking-widest text-zinc-400">Shopping Guide</span>
              </div>
            )}
          </div>

          {/* Render parsed contents */}
          <div className="prose dark:prose-invert max-w-none pt-4">
            {renderMarkdown(post.content)}
          </div>
        </article>

        {/* Sidebar recommendations */}
        <aside className="lg:col-span-1 space-y-6">
          {post.category && (
            <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md border border-indigo-800 space-y-4">
              <h4 className="font-bold text-sm uppercase tracking-wider text-indigo-300">Category Deals</h4>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Looking for the products mentioned in this guide? Check out our compiled price lists.
              </p>
              <Link href={`/categories/${post.category.slug}`}>
                <Button size="sm" className="w-full bg-white hover:bg-zinc-100 text-indigo-950 font-bold rounded-xl mt-2 flex items-center justify-center gap-1">
                  View {post.category.name} Deals <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}

          {recentPosts.length > 0 && (
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4 shadow-sm">
              <h4 className="font-bold text-sm uppercase tracking-wider text-zinc-400 pb-2 border-b border-zinc-100 dark:border-zinc-900">
                Recent Articles
              </h4>
              <div className="flex flex-col gap-4">
                {recentPosts.map((rPost) => (
                  <Link
                    key={rPost.id}
                    href={`/blog/${rPost.slug}`}
                    className="group flex gap-3 text-xs leading-normal items-start"
                  >
                    <div className="relative h-14 w-20 bg-zinc-100 dark:bg-zinc-900 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center border border-zinc-200 dark:border-zinc-800">
                      {rPost.coverImage ? (
                        <Image src={rPost.coverImage} alt={rPost.title} fill className="object-cover" />
                      ) : (
                        <BookOpen className="h-4 w-4 text-zinc-400" />
                      )}
                    </div>
                    <div className="space-y-1 min-w-0">
                      <h5 className="font-bold text-zinc-900 dark:text-zinc-100 line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {rPost.title}
                      </h5>
                      <span className="text-[10px] text-zinc-400">
                        {new Date(rPost.publishedAt || "").toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

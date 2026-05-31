import Link from "next/link";
import { blogRepository } from "@/repositories/blog.repository";
import { BlogListTable } from "@/components/admin/blog-list-table";
import { ChevronRight, FileText } from "lucide-react";

export default async function AdminBlogPage() {
  const result = await blogRepository.findMany({
    page: 1,
    limit: 100,
  });

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
        <Link href="/admin" className="hover:text-indigo-650 transition-colors">Admin</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Blog</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <FileText className="h-6 w-6 text-indigo-500" /> Blog Management
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Write, schedule, and edit content marketing blog posts and articles
          </p>
        </div>
      </div>

      {/* Blog List Table */}
      <BlogListTable initialPosts={result.data} />
    </div>
  );
}

import Link from "next/link";
import { blogRepository } from "@/repositories/blog.repository";
import { categoryRepository } from "@/repositories/category.repository";
import { BlogForm } from "@/components/admin/blog-form";
import { ChevronRight, FileText } from "lucide-react";

export default async function NewBlogPostPage() {
  const blogCategories = await blogRepository.findAllCategories();
  const categories = await categoryRepository.findAllActive();

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
        <Link href="/admin" className="hover:text-indigo-650 transition-colors">Admin</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/admin/blog" className="hover:text-indigo-650 transition-colors">Blog</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">New Post</span>
      </nav>

      {/* Header */}
      <div className="border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <FileText className="h-6 w-6 text-indigo-500" /> Write Article
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Create and compose a new article for the public marketing blog
        </p>
      </div>

      {/* Form */}
      <BlogForm blogCategories={blogCategories} categories={categories} />
    </div>
  );
}

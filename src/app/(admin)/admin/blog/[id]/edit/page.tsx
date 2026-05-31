import Link from "next/link";
import { notFound } from "next/navigation";
import { blogRepository } from "@/repositories/blog.repository";
import { categoryRepository } from "@/repositories/category.repository";
import { BlogForm } from "@/components/admin/blog-form";
import { ChevronRight, FileText } from "lucide-react";

interface EditBlogPostPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditBlogPostPage({ params }: EditBlogPostPageProps) {
  const resolvedParams = await params;
  const post = await blogRepository.findById(resolvedParams.id);

  if (!post) {
    notFound();
  }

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
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Edit Post</span>
      </nav>

      {/* Header */}
      <div className="border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <FileText className="h-6 w-6 text-indigo-500" /> Edit Article: {post.title}
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Modify post body content, status, slug, and search engine optimization configurations
        </p>
      </div>

      {/* Form */}
      <BlogForm post={post} blogCategories={blogCategories} categories={categories} />
    </div>
  );
}

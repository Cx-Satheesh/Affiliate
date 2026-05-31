"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { createBlogPost, updateBlogPost } from "@/actions/blog.actions";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

interface BlogFormProps {
  post?: {
    id: string;
    title: string;
    slug: string;
    excerpt?: string | null;
    content: string;
    coverImage?: string | null;
    status: string;
    blogCategoryId?: string | null;
    categoryId?: string | null;
    metaTitle?: string | null;
    metaDescription?: string | null;
    keywords: string[];
  };
  blogCategories: { id: string; name: string }[];
  categories: { id: string; name: string }[];
}

export function BlogForm({ post, blogCategories, categories }: BlogFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const isEdit = !!post;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const formData = new FormData(e.currentTarget);

    try {
      const res = isEdit
        ? await updateBlogPost(post.id, formData)
        : await createBlogPost(formData);

      if (res.success) {
        toast.success(isEdit ? "Blog post updated successfully!" : "Blog post created successfully!");
        router.push("/admin/blog");
        router.refresh();
      } else {
        toast.error(res.error || "Failed to save blog post");
        if (res.errors) {
          setErrors(res.errors);
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Title */}
        <div className="space-y-1.5 col-span-2">
          <Label htmlFor="title" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
            Post Title *
          </Label>
          <Input
            id="title"
            name="title"
            defaultValue={post?.title || ""}
            required
            placeholder="e.g. 10 Best Electronics Deals of the Year"
            className="h-10"
          />
          {errors.title && <p className="text-[10px] text-red-500 font-semibold">{errors.title[0]}</p>}
        </div>

        {/* Slug */}
        <div className="space-y-1.5 col-span-2 md:col-span-1">
          <Label htmlFor="slug" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
            URL Slug (Optional)
          </Label>
          <Input
            id="slug"
            name="slug"
            defaultValue={post?.slug || ""}
            placeholder="e.g. electronics-deals-year"
            className="h-10"
          />
          {errors.slug && <p className="text-[10px] text-red-500 font-semibold">{errors.slug[0]}</p>}
        </div>

        {/* Status */}
        <div className="space-y-1.5 col-span-2 md:col-span-1">
          <Label htmlFor="status" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
            Status
          </Label>
          <select
            id="status"
            name="status"
            defaultValue={post?.status || "DRAFT"}
            className="w-full h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>

        {/* Blog Category */}
        <div className="space-y-1.5 col-span-2 md:col-span-1">
          <Label htmlFor="blogCategoryId" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
            Blog Category
          </Label>
          <select
            id="blogCategoryId"
            name="blogCategoryId"
            defaultValue={post?.blogCategoryId || ""}
            className="w-full h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="">Select Blog Category</option>
            {blogCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Product Category (link products) */}
        <div className="space-y-1.5 col-span-2 md:col-span-1">
          <Label htmlFor="categoryId" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
            Relates to Product Category
          </Label>
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={post?.categoryId || ""}
            className="w-full h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="">None (General Blog)</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Cover Image URL */}
        <div className="space-y-1.5 col-span-2">
          <Label htmlFor="coverImage" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
            Cover Image URL
          </Label>
          <Input
            id="coverImage"
            name="coverImage"
            defaultValue={post?.coverImage || ""}
            placeholder="e.g. /uploads/general/blog-cover.png"
            className="h-10"
          />
        </div>

        {/* Excerpt */}
        <div className="space-y-1.5 col-span-2">
          <Label htmlFor="excerpt" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
            Excerpt (Short summary)
          </Label>
          <Textarea
            id="excerpt"
            name="excerpt"
            defaultValue={post?.excerpt || ""}
            rows={2}
            placeholder="Write a brief intro hook..."
            className="resize-none"
          />
          {errors.excerpt && <p className="text-[10px] text-red-500 font-semibold">{errors.excerpt[0]}</p>}
        </div>

        {/* Content */}
        <div className="space-y-1.5 col-span-2">
          <Label htmlFor="content" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
            Post Body Content *
          </Label>
          <Textarea
            id="content"
            name="content"
            defaultValue={post?.content || ""}
            required
            rows={12}
            placeholder="Write your article markdown or text body here..."
            className="font-sans text-sm"
          />
          {errors.content && <p className="text-[10px] text-red-500 font-semibold">{errors.content[0]}</p>}
        </div>
      </div>

      {/* SEO Section */}
      <div className="border-t border-zinc-150 dark:border-zinc-800 pt-6 mt-4 space-y-4">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
          Blog Post SEO Settings
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5 col-span-2">
            <Label htmlFor="metaTitle" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
              Meta Title
            </Label>
            <Input
              id="metaTitle"
              name="metaTitle"
              defaultValue={post?.metaTitle || ""}
              placeholder="Recommended: under 70 characters"
              className="h-10"
            />
            {errors.metaTitle && <p className="text-[10px] text-red-500 font-semibold">{errors.metaTitle[0]}</p>}
          </div>

          <div className="space-y-1.5 col-span-2">
            <Label htmlFor="metaDescription" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
              Meta Description
            </Label>
            <Textarea
              id="metaDescription"
              name="metaDescription"
              defaultValue={post?.metaDescription || ""}
              rows={2}
              placeholder="Recommended: under 160 characters"
              className="resize-none"
            />
            {errors.metaDescription && <p className="text-[10px] text-red-500 font-semibold">{errors.metaDescription[0]}</p>}
          </div>

          <div className="space-y-1.5 col-span-2">
            <Label htmlFor="keywords" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
              Keywords (Comma separated)
            </Label>
            <Input
              id="keywords"
              name="keywords"
              defaultValue={post?.keywords.join(", ") || ""}
              placeholder="shopping guide, best electronic deals, comparison shopping"
              className="h-10"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="border-t border-zinc-150 dark:border-zinc-800 pt-6 flex items-center justify-between gap-4">
        <Link href="/admin/blog">
          <Button type="button" variant="outline" className="rounded-lg h-10">
            <ArrowLeft className="h-4 w-4 mr-1.5" /> Back
          </Button>
        </Link>
        <Button
          type="submit"
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg h-10 font-bold px-6 shadow-md flex items-center justify-center gap-1.5"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {isEdit ? "Update Article" : "Publish Article"}
        </Button>
      </div>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { createCategory, updateCategory } from "@/actions/category.actions";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

interface CategoryFormProps {
  category?: {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    image?: string | null;
    icon?: string | null;
    parentId?: string | null;
    sortOrder: number;
    isActive: boolean;
    metaTitle?: string | null;
    metaDescription?: string | null;
    keywords: string[];
  };
  parentCategories: { id: string; name: string }[];
}

export function CategoryForm({ category, parentCategories }: CategoryFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const isEdit = !!category;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const formData = new FormData(e.currentTarget);
    // Explicitly add boolean check since checkbox form data can be tricky
    formData.set("isActive", formData.get("isActive") === "on" ? "true" : "false");

    try {
      const res = isEdit
        ? await updateCategory(category.id, formData)
        : await createCategory(formData);

      if (res.success) {
        toast.success(isEdit ? "Category updated successfully!" : "Category created successfully!");
        router.push("/admin/categories");
        router.refresh();
      } else {
        toast.error(res.error || "Failed to save category");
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
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Name */}
        <div className="space-y-1.5 col-span-2 md:col-span-1">
          <Label htmlFor="name" className="text-xs font-bold text-zinc-600 dark:text-zinc-350">
            Category Name *
          </Label>
          <Input
            id="name"
            name="name"
            defaultValue={category?.name || ""}
            required
            placeholder="e.g. Smartphones"
            className="h-10"
          />
          {errors.name && <p className="text-[10px] text-red-500 font-semibold">{errors.name[0]}</p>}
        </div>

        {/* Slug */}
        <div className="space-y-1.5 col-span-2 md:col-span-1">
          <Label htmlFor="slug" className="text-xs font-bold text-zinc-600 dark:text-zinc-350">
            URL Slug (Optional)
          </Label>
          <Input
            id="slug"
            name="slug"
            defaultValue={category?.slug || ""}
            placeholder="e.g. smartphones"
            className="h-10"
          />
          {errors.slug && <p className="text-[10px] text-red-500 font-semibold">{errors.slug[0]}</p>}
        </div>

        {/* Parent Category */}
        <div className="space-y-1.5 col-span-2 md:col-span-1">
          <Label htmlFor="parentId" className="text-xs font-bold text-zinc-600 dark:text-zinc-350">
            Parent Category
          </Label>
          <select
            id="parentId"
            name="parentId"
            defaultValue={category?.parentId || ""}
            className="w-full h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="">None (Top-Level Category)</option>
            {parentCategories
              .filter((p) => p.id !== category?.id) // Don't allow selecting self as parent
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
          </select>
        </div>

        {/* Icon */}
        <div className="space-y-1.5 col-span-2 md:col-span-1">
          <Label htmlFor="icon" className="text-xs font-bold text-zinc-600 dark:text-zinc-350">
            Lucide Icon Name
          </Label>
          <Input
            id="icon"
            name="icon"
            defaultValue={category?.icon || ""}
            placeholder="e.g. Laptop, Shirt, Home"
            className="h-10"
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5 col-span-2">
          <Label htmlFor="description" className="text-xs font-bold text-zinc-600 dark:text-zinc-350">
            Description
          </Label>
          <Textarea
            id="description"
            name="description"
            defaultValue={category?.description || ""}
            rows={3}
            placeholder="Brief summary of category deals..."
            className="resize-none"
          />
        </div>

        {/* Image URL */}
        <div className="space-y-1.5 col-span-2 md:col-span-1">
          <Label htmlFor="image" className="text-xs font-bold text-zinc-600 dark:text-zinc-350">
            Cover Image URL
          </Label>
          <Input
            id="image"
            name="image"
            defaultValue={category?.image || ""}
            placeholder="/uploads/categories/default.png"
            className="h-10"
          />
        </div>

        {/* Sort Order */}
        <div className="space-y-1.5 col-span-2 md:col-span-1">
          <Label htmlFor="sortOrder" className="text-xs font-bold text-zinc-600 dark:text-zinc-350">
            Sort Order
          </Label>
          <Input
            id="sortOrder"
            name="sortOrder"
            type="number"
            defaultValue={category?.sortOrder ?? 0}
            className="h-10"
          />
        </div>

        {/* Status Toggle */}
        <div className="col-span-2 flex items-center gap-2 pt-2">
          <input
            id="isActive"
            name="isActive"
            type="checkbox"
            defaultChecked={category ? category.isActive : true}
            className="h-4.5 w-4.5 rounded border-zinc-200 dark:border-zinc-800 accent-indigo-650 cursor-pointer"
          />
          <Label htmlFor="isActive" className="text-xs font-bold text-zinc-700 dark:text-zinc-300 cursor-pointer">
            This category is active and visible on public website
          </Label>
        </div>
      </div>

      {/* SEO Section */}
      <div className="border-t border-zinc-150 dark:border-zinc-800 pt-6 mt-4 space-y-4">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
          SEO Meta Tags
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5 col-span-2">
            <Label htmlFor="metaTitle" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">
              Meta Title
            </Label>
            <Input
              id="metaTitle"
              name="metaTitle"
              defaultValue={category?.metaTitle || ""}
              placeholder="Recommended: under 60 characters"
              className="h-10"
            />
          </div>
          <div className="space-y-1.5 col-span-2">
            <Label htmlFor="metaDescription" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">
              Meta Description
            </Label>
            <Textarea
              id="metaDescription"
              name="metaDescription"
              defaultValue={category?.metaDescription || ""}
              rows={2}
              placeholder="Recommended: under 160 characters"
              className="resize-none"
            />
          </div>
          <div className="space-y-1.5 col-span-2">
            <Label htmlFor="keywords" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">
              Keywords (Comma separated)
            </Label>
            <Input
              id="keywords"
              name="keywords"
              defaultValue={category?.keywords.join(", ") || ""}
              placeholder="smartphones, phone prices, best phone deals"
              className="h-10"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="border-t border-zinc-150 dark:border-zinc-800 pt-6 flex items-center justify-between gap-4">
        <Link href="/admin/categories">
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
          {isEdit ? "Update Category" : "Create Category"}
        </Button>
      </div>
    </form>
  );
}

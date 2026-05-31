"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { createBrand, updateBrand } from "@/actions/brand.actions";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

interface BrandFormProps {
  brand?: {
    id: string;
    name: string;
    slug: string;
    logo?: string | null;
    description?: string | null;
    website?: string | null;
    isActive: boolean;
  };
}

export function BrandForm({ brand }: BrandFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const isEdit = !!brand;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const formData = new FormData(e.currentTarget);
    formData.set("isActive", formData.get("isActive") === "on" ? "true" : "false");

    try {
      const res = isEdit
        ? await updateBrand(brand.id, formData)
        : await createBrand(formData);

      if (res.success) {
        toast.success(isEdit ? "Brand updated successfully!" : "Brand created successfully!");
        router.push("/admin/brands");
        router.refresh();
      } else {
        toast.error(res.error || "Failed to save brand");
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
            Brand Name *
          </Label>
          <Input
            id="name"
            name="name"
            defaultValue={brand?.name || ""}
            required
            placeholder="e.g. Apple"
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
            defaultValue={brand?.slug || ""}
            placeholder="e.g. apple"
            className="h-10"
          />
          {errors.slug && <p className="text-[10px] text-red-500 font-semibold">{errors.slug[0]}</p>}
        </div>

        {/* Logo URL */}
        <div className="space-y-1.5 col-span-2">
          <Label htmlFor="logo" className="text-xs font-bold text-zinc-600 dark:text-zinc-350">
            Logo Image URL
          </Label>
          <Input
            id="logo"
            name="logo"
            defaultValue={brand?.logo || ""}
            placeholder="e.g. https://images.in/logos/apple.png"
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
            defaultValue={brand?.description || ""}
            rows={3}
            placeholder="Brief overview of the brand..."
            className="resize-none"
          />
        </div>

        {/* Website */}
        <div className="space-y-1.5 col-span-2">
          <Label htmlFor="website" className="text-xs font-bold text-zinc-600 dark:text-zinc-350">
            Official Website URL
          </Label>
          <Input
            id="website"
            name="website"
            type="url"
            defaultValue={brand?.website || ""}
            placeholder="e.g. https://www.apple.com"
            className="h-10"
          />
          {errors.website && <p className="text-[10px] text-red-500 font-semibold">{errors.website[0]}</p>}
        </div>

        {/* Status Toggle */}
        <div className="col-span-2 flex items-center gap-2 pt-2">
          <input
            id="isActive"
            name="isActive"
            type="checkbox"
            defaultChecked={brand ? brand.isActive : true}
            className="h-4.5 w-4.5 rounded border-zinc-200 dark:border-zinc-800 accent-indigo-650 cursor-pointer"
          />
          <Label htmlFor="isActive" className="text-xs font-bold text-zinc-700 dark:text-zinc-300 cursor-pointer">
            This brand is active and associated products can be listed
          </Label>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="border-t border-zinc-150 dark:border-zinc-800 pt-6 flex items-center justify-between gap-4">
        <Link href="/admin/brands">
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
          {isEdit ? "Update Brand" : "Create Brand"}
        </Button>
      </div>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createAffiliateSource, updateAffiliateSource } from "@/actions/affiliate.actions";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

interface AffiliateSourceFormProps {
  source?: {
    id: string;
    name: string;
    slug: string;
    logo?: string | null;
    website?: string | null;
    isActive: boolean;
    apiKey?: string | null;
    apiSecret?: string | null;
    trackingId?: string | null;
  };
}

export function AffiliateSourceForm({ source }: AffiliateSourceFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const isEdit = !!source;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const formData = new FormData(e.currentTarget);
    formData.set("isActive", formData.get("isActive") === "on" ? "true" : "false");

    try {
      const res = isEdit
        ? await updateAffiliateSource(source.id, formData)
        : await createAffiliateSource(formData);

      if (res.success) {
        toast.success(isEdit ? "Affiliate source updated!" : "Affiliate source created!");
        router.push("/admin/affiliate-sources");
        router.refresh();
      } else {
        toast.error(res.error || "Failed to save affiliate source");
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
          <Label htmlFor="name" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
            Source Name *
          </Label>
          <Input
            id="name"
            name="name"
            defaultValue={source?.name || ""}
            required
            placeholder="e.g. Amazon"
            className="h-10"
          />
          {errors.name && <p className="text-[10px] text-red-500 font-semibold">{errors.name[0]}</p>}
        </div>

        {/* Slug */}
        <div className="space-y-1.5 col-span-2 md:col-span-1">
          <Label htmlFor="slug" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
            URL Slug (Optional)
          </Label>
          <Input
            id="slug"
            name="slug"
            defaultValue={source?.slug || ""}
            placeholder="e.g. amazon"
            className="h-10"
          />
          {errors.slug && <p className="text-[10px] text-red-500 font-semibold">{errors.slug[0]}</p>}
        </div>

        {/* Logo URL */}
        <div className="space-y-1.5 col-span-2">
          <Label htmlFor="logo" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
            Logo Image URL
          </Label>
          <Input
            id="logo"
            name="logo"
            defaultValue={source?.logo || ""}
            placeholder="e.g. https://images.in/logos/amazon.png"
            className="h-10"
          />
        </div>

        {/* Website */}
        <div className="space-y-1.5 col-span-2">
          <Label htmlFor="website" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
            Website URL
          </Label>
          <Input
            id="website"
            name="website"
            type="url"
            defaultValue={source?.website || ""}
            placeholder="e.g. https://www.amazon.in"
            className="h-10"
          />
          {errors.website && <p className="text-[10px] text-red-500 font-semibold">{errors.website[0]}</p>}
        </div>

        {/* API Credentials Section */}
        <div className="col-span-2 border-t border-zinc-150 dark:border-zinc-800 pt-4 mt-2 space-y-4">
          <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
            API Credentials (Optional)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* API Key */}
            <div className="space-y-1.5 col-span-2 md:col-span-1">
              <Label htmlFor="apiKey" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
                API Key
              </Label>
              <Input
                id="apiKey"
                name="apiKey"
                type="password"
                defaultValue={source?.apiKey || ""}
                placeholder="••••••••••••••••"
                className="h-10"
              />
            </div>

            {/* API Secret */}
            <div className="space-y-1.5 col-span-2 md:col-span-1">
              <Label htmlFor="apiSecret" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
                API Secret
              </Label>
              <Input
                id="apiSecret"
                name="apiSecret"
                type="password"
                defaultValue={source?.apiSecret || ""}
                placeholder="••••••••••••••••"
                className="h-10"
              />
            </div>

            {/* Tracking ID */}
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="trackingId" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
                Affiliate Tracking ID / Associate Tag
              </Label>
              <Input
                id="trackingId"
                name="trackingId"
                defaultValue={source?.trackingId || ""}
                placeholder="e.g. tracking-21"
                className="h-10"
              />
            </div>
          </div>
        </div>

        {/* Status Toggle */}
        <div className="col-span-2 flex items-center gap-2 pt-2">
          <input
            id="isActive"
            name="isActive"
            type="checkbox"
            defaultChecked={source ? source.isActive : true}
            className="h-4.5 w-4.5 rounded border-zinc-200 dark:border-zinc-800 accent-indigo-650 cursor-pointer"
          />
          <Label htmlFor="isActive" className="text-xs font-bold text-zinc-700 dark:text-zinc-300 cursor-pointer">
            This source is active and stores can link products to it
          </Label>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="border-t border-zinc-150 dark:border-zinc-800 pt-6 flex items-center justify-between gap-4">
        <Link href="/admin/affiliate-sources">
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
          {isEdit ? "Update Source" : "Create Source"}
        </Button>
      </div>
    </form>
  );
}

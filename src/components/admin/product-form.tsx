"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  createProduct,
  updateProduct,
  updateProductSpecifications,
  upsertAffiliateLink,
  addProductImages
} from "@/actions/product.actions";
import {
  ArrowLeft,
  Loader2,
  Settings,
  ListTodo,
  ExternalLink,
  Plus,
  Trash2,
  Save,
  Link2,
  Image as ImageIcon
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ProductFormProps {
  product?: {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    shortDescription?: string | null;
    features: string[];
    status: string;
    isFeatured: boolean;
    isTrending: boolean;
    basePrice: any;
    originalPrice?: any;
    categoryId: string;
    brandId?: string | null;
    metaTitle?: string | null;
    metaDescription?: string | null;
    keywords: string[];
    specifications: { id: string; name: string; value: string; group?: string | null }[];
    affiliateLinks: {
      id: string;
      url: string;
      currentPrice: any;
      originalPrice?: any;
      isAvailable: boolean;
      sourceId: string;
      source: { name: string };
    }[];
    images: { id: string; url: string; alt?: string | null }[];
  };
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
  sources: { id: string; name: string }[];
}

export function ProductForm({ product, categories, brands, sources }: ProductFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("general");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const isEdit = !!product;

  // Specs Tab State
  const [specs, setSpecs] = useState(
    product?.specifications.map((s) => ({
      name: s.name,
      value: s.value,
      group: s.group || "",
    })) || []
  );

  // Store Links Tab State
  const [links, setLinks] = useState(product?.affiliateLinks || []);
  const [newLink, setNewLink] = useState({
    sourceId: "",
    url: "",
    currentPrice: "",
    originalPrice: "",
  });

  // Images Tab State
  const [images, setImages] = useState(product?.images || []);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageAlt, setNewImageAlt] = useState("");

  const handleGeneralSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const formData = new FormData(e.currentTarget);
    formData.set("isFeatured", formData.get("isFeatured") === "on" ? "true" : "false");
    formData.set("isTrending", formData.get("isTrending") === "on" ? "true" : "false");

    try {
      const res = isEdit
        ? await updateProduct(product.id, formData)
        : await createProduct(formData);

      if (res.success) {
        toast.success(isEdit ? "Product updated successfully!" : "Product created successfully!");
        if (!isEdit && res.data) {
          // If we created a new product, redirect to its edit screen to add specs and store links
          router.push(`/admin/products/${res.data.id}/edit`);
        } else {
          router.push("/admin/products");
          router.refresh();
        }
      } else {
        toast.error(res.error || "Failed to save product");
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

  const handleSpecsSave = async () => {
    if (!product) return;
    setLoading(true);
    try {
      const res = await updateProductSpecifications(product.id, specs);
      if (res.success) {
        toast.success("Specifications updated successfully!");
        router.refresh();
      } else {
        toast.error(res.error || "Failed to save specifications");
      }
    } catch (err) {
      console.error(err);
      toast.error("Unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleAddSpecRow = () => {
    setSpecs([...specs, { name: "", value: "", group: "" }]);
  };

  const handleRemoveSpecRow = (idx: number) => {
    setSpecs(specs.filter((_, i) => i !== idx));
  };

  const handleSpecChange = (idx: number, field: "name" | "value" | "group", val: string) => {
    setSpecs(
      specs.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !newLink.sourceId || !newLink.url) return;
    setLoading(true);

    try {
      const res = await upsertAffiliateLink(product.id, newLink.sourceId, {
        url: newLink.url,
        currentPrice: newLink.currentPrice ? parseFloat(newLink.currentPrice) : undefined,
        originalPrice: newLink.originalPrice ? parseFloat(newLink.originalPrice) : undefined,
        isAvailable: true,
      });

      if (res.success) {
        toast.success("Affiliate link saved!");
        // Refresh local state and form
        const sourceName = sources.find((s) => s.id === newLink.sourceId)?.name || "Store";
        setLinks((prev) => [
          ...prev.filter((l) => l.sourceId !== newLink.sourceId),
          {
            id: Math.random().toString(),
            url: newLink.url,
            currentPrice: newLink.currentPrice,
            originalPrice: newLink.originalPrice,
            isAvailable: true,
            sourceId: newLink.sourceId,
            source: { name: sourceName },
          },
        ]);
        setNewLink({ sourceId: "", url: "", currentPrice: "", originalPrice: "" });
        router.refresh();
      } else {
        toast.error(res.error || "Failed to save link");
      }
    } catch (err) {
      console.error(err);
      toast.error("Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  const handleAddImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !newImageUrl) return;
    setLoading(true);

    try {
      const res = await addProductImages(product.id, [
        { url: newImageUrl, alt: newImageAlt, sortOrder: images.length },
      ]);

      if (res.success) {
        toast.success("Image added!");
        setImages((prev) => [
          ...prev,
          { id: Math.random().toString(), url: newImageUrl, alt: newImageAlt },
        ]);
        setNewImageUrl("");
        setNewImageAlt("");
        router.refresh();
      } else {
        toast.error(res.error || "Failed to add image");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tabs list (Only show on Edit mode) */}
      {isEdit && (
        <div className="flex gap-1 border-b border-zinc-200 dark:border-zinc-800 pb-px overflow-x-auto">
          {[
            { id: "general", label: "General Info", icon: Settings },
            { id: "specs", label: "Specifications", icon: ListTodo },
            { id: "links", label: "Store Links", icon: Link2 },
            { id: "images", label: "Product Images", icon: ImageIcon },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 text-xs font-bold border-b-2 whitespace-nowrap transition-colors",
                  activeTab === tab.id
                    ? "border-indigo-650 text-indigo-650 dark:text-indigo-400"
                    : "border-transparent text-zinc-550 hover:text-zinc-800 dark:hover:text-zinc-350"
                )}
              >
                <Icon className="h-4 w-4" /> {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Tab: General Info */}
      {activeTab === "general" && (
        <form onSubmit={handleGeneralSubmit} className="space-y-6 max-w-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name */}
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="name" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">
                Product Name *
              </Label>
              <Input
                id="name"
                name="name"
                defaultValue={product?.name || ""}
                required
                placeholder="e.g. Samsung Galaxy S24 Ultra"
                className="h-10"
              />
              {errors.name && <p className="text-[10px] text-red-500 font-semibold">{errors.name[0]}</p>}
            </div>

            {/* Slug */}
            <div className="space-y-1.5 col-span-2 md:col-span-1">
              <Label htmlFor="slug" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">
                URL Slug (Optional)
              </Label>
              <Input
                id="slug"
                name="slug"
                defaultValue={product?.slug || ""}
                placeholder="e.g. samsung-galaxy-s24-ultra"
                className="h-10"
              />
              {errors.slug && <p className="text-[10px] text-red-500 font-semibold">{errors.slug[0]}</p>}
            </div>

            {/* Base Display Price */}
            <div className="space-y-1.5 col-span-2 md:col-span-1">
              <Label htmlFor="basePrice" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">
                Base Display Price (₹) *
              </Label>
              <Input
                id="basePrice"
                name="basePrice"
                type="number"
                defaultValue={product?.basePrice ? Number(product.basePrice) : ""}
                required
                placeholder="e.g. 124999"
                className="h-10"
              />
              {errors.basePrice && <p className="text-[10px] text-red-500 font-semibold">{errors.basePrice[0]}</p>}
            </div>

            {/* Original Price */}
            <div className="space-y-1.5 col-span-2 md:col-span-1">
              <Label htmlFor="originalPrice" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">
                Original Price / MRP (₹)
              </Label>
              <Input
                id="originalPrice"
                name="originalPrice"
                type="number"
                defaultValue={product?.originalPrice ? Number(product.originalPrice) : ""}
                placeholder="e.g. 139999"
                className="h-10"
              />
            </div>

            {/* Category */}
            <div className="space-y-1.5 col-span-2 md:col-span-1">
              <Label htmlFor="categoryId" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">
                Category *
              </Label>
              <select
                id="categoryId"
                name="categoryId"
                defaultValue={product?.categoryId || ""}
                required
                className="w-full h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm cursor-pointer focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Brand */}
            <div className="space-y-1.5 col-span-2 md:col-span-1">
              <Label htmlFor="brandId" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">
                Brand
              </Label>
              <select
                id="brandId"
                name="brandId"
                defaultValue={product?.brandId || ""}
                className="w-full h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm cursor-pointer focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">Select Brand</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div className="space-y-1.5 col-span-2 md:col-span-1">
              <Label htmlFor="status" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">
                Status
              </Label>
              <select
                id="status"
                name="status"
                defaultValue={product?.status || "DRAFT"}
                className="w-full h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm cursor-pointer focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="DRAFT">Draft</option>
                <option value="PENDING_REVIEW">Pending Review</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            {/* Features (Checklist items separated by line breaks) */}
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="features" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">
                Bullet Features (one per line)
              </Label>
              <Textarea
                id="features"
                name="features"
                defaultValue={product?.features.join("\n") || ""}
                rows={4}
                placeholder="6.8-inch Dynamic AMOLED&#10;Snapdragon 8 Gen 3&#10;Built-in S Pen"
                className="resize-none"
              />
            </div>

            {/* Short Description */}
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="shortDescription" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">
                Short Description
              </Label>
              <Input
                id="shortDescription"
                name="shortDescription"
                defaultValue={product?.shortDescription || ""}
                placeholder="Summarize product in one sentence..."
                className="h-10"
              />
            </div>

            {/* Full Description */}
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="description" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">
                Description
              </Label>
              <Textarea
                id="description"
                name="description"
                defaultValue={product?.description || ""}
                rows={4}
                placeholder="Full markdown/text product description..."
                className="resize-none"
              />
            </div>

            {/* Badges */}
            <div className="col-span-2 flex flex-wrap gap-6 pt-2">
              <div className="flex items-center gap-2">
                <input
                  id="isFeatured"
                  name="isFeatured"
                  type="checkbox"
                  defaultChecked={product?.isFeatured || false}
                  className="h-4.5 w-4.5 rounded border-zinc-200 accent-indigo-650 cursor-pointer"
                />
                <Label htmlFor="isFeatured" className="text-xs font-bold text-zinc-700 dark:text-zinc-350 cursor-pointer">
                  Feature this product in landing carousels
                </Label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="isTrending"
                  name="isTrending"
                  type="checkbox"
                  defaultChecked={product?.isTrending || false}
                  className="h-4.5 w-4.5 rounded border-zinc-200 accent-indigo-650 cursor-pointer"
                />
                <Label htmlFor="isTrending" className="text-xs font-bold text-zinc-700 dark:text-zinc-350 cursor-pointer">
                  Tag as Trending Deal
                </Label>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="border-t border-zinc-150 dark:border-zinc-800 pt-6 flex items-center justify-between gap-4">
            <Link href="/admin/products">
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
              {isEdit ? "Update General Info" : "Create Product & Continue"}
            </Button>
          </div>
        </form>
      )}

      {/* Tab: Specifications */}
      {activeTab === "specs" && isEdit && (
        <div className="space-y-6 max-w-3xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Technical Specifications
              </h3>
              <p className="text-[11px] text-zinc-400">Add technical parameter groups (e.g. Display, Battery, OS)</p>
            </div>
            <Button size="sm" variant="outline" onClick={handleAddSpecRow} className="text-indigo-600 rounded-lg">
              <Plus className="h-4 w-4 mr-1" /> Add Spec Row
            </Button>
          </div>

          <div className="space-y-3">
            {specs.length > 0 ? (
              specs.map((spec, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <Input
                    placeholder="Group (e.g. Display)"
                    value={spec.group}
                    onChange={(e) => handleSpecChange(idx, "group", e.target.value)}
                    className="w-1/4 h-9"
                  />
                  <Input
                    placeholder="Name (e.g. Resolution)"
                    value={spec.name}
                    onChange={(e) => handleSpecChange(idx, "name", e.target.value)}
                    className="w-1/3 h-9"
                  />
                  <Input
                    placeholder="Value (e.g. 1080x2400)"
                    value={spec.value}
                    onChange={(e) => handleSpecChange(idx, "value", e.target.value)}
                    className="flex-1 h-9"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveSpecRow(idx)}
                    className="text-red-500 hover:text-red-750 hover:bg-red-50 dark:hover:bg-red-950/20 h-9 w-9 flex-shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-xs text-zinc-400 italic">No specifications defined. Click Add to define.</div>
            )}
          </div>

          <div className="border-t border-zinc-150 dark:border-zinc-800 pt-6 flex justify-end">
            <Button
              disabled={loading}
              onClick={handleSpecsSave}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg h-10 font-bold px-6 shadow-md flex items-center justify-center gap-1.5"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Specifications
            </Button>
          </div>
        </div>
      )}

      {/* Tab: Store Links */}
      {activeTab === "links" && isEdit && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add new store link */}
          <div className="lg:col-span-1 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm h-fit space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider pb-2 border-b border-zinc-100 dark:border-zinc-850">
              Add Store Pricing
            </h3>
            <form onSubmit={handleAddLink} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-zinc-600">Store / Partner *</Label>
                <select
                  required
                  value={newLink.sourceId}
                  onChange={(e) => setNewLink({ ...newLink, sourceId: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold cursor-pointer focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">Choose Store</option>
                  {sources.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-zinc-600">Affiliate URL *</Label>
                <Input
                  required
                  type="url"
                  placeholder="https://store.in/product-id"
                  value={newLink.url}
                  onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-zinc-600">Current Price (₹) *</Label>
                <Input
                  required
                  type="number"
                  placeholder="Price paid by user"
                  value={newLink.currentPrice}
                  onChange={(e) => setNewLink({ ...newLink, currentPrice: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-zinc-600">Original Price (₹)</Label>
                <Input
                  type="number"
                  placeholder="List price (MRP)"
                  value={newLink.originalPrice}
                  onChange={(e) => setNewLink({ ...newLink, originalPrice: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-9 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold"
              >
                {loading ? "Saving link..." : "Attach Store Link"}
              </Button>
            </form>
          </div>

          {/* List of currently associated links */}
          <div className="lg:col-span-2 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider pb-2 border-b border-zinc-100 dark:border-zinc-850">
              Attached Store Prices
            </h3>
            {links.length > 0 ? (
              <div className="space-y-3">
                {links.map((link) => (
                  <div
                    key={link.id}
                    className="flex items-center justify-between p-3.5 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50/20 text-xs font-semibold"
                  >
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        {link.source.name}
                      </span>
                      <div className="flex gap-2 items-center">
                        <span className="text-indigo-650 dark:text-indigo-400 font-bold">
                          ₹{Number(link.currentPrice).toLocaleString("en-IN")}
                        </span>
                        {link.originalPrice && Number(link.originalPrice) > Number(link.currentPrice) && (
                          <span className="text-zinc-400 line-through text-[10px]">
                            ₹{Number(link.originalPrice).toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>
                      <a
                        href={link.url}
                        target="_blank"
                        className="text-[10px] text-zinc-450 hover:text-indigo-500 font-medium flex items-center gap-0.5"
                      >
                        Visit store page <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-xs text-zinc-400 italic">No store prices linked yet. Use the form to link stores.</div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Product Images */}
      {activeTab === "images" && isEdit && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add image URL */}
          <div className="lg:col-span-1 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm h-fit space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider pb-2 border-b border-zinc-100 dark:border-zinc-850">
              Link Product Image
            </h3>
            <form onSubmit={handleAddImage} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-zinc-650 dark:text-zinc-350">Image URL *</Label>
                <Input
                  required
                  placeholder="https://images.in/product.jpg"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-zinc-650 dark:text-zinc-350">Alt Label Text</Label>
                <Input
                  placeholder="Front view, side view, etc."
                  value={newImageAlt}
                  onChange={(e) => setNewImageAlt(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-9 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold"
              >
                {loading ? "Adding image..." : "Attach Image"}
              </Button>
            </form>
          </div>

          {/* Linked images list */}
          <div className="lg:col-span-2 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider pb-2 border-b border-zinc-100 dark:border-zinc-850">
              Linked Gallery Images
            </h3>
            {images.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {images.map((img) => (
                  <div
                    key={img.id}
                    className="relative aspect-square border border-zinc-200 dark:border-zinc-850 rounded-xl overflow-hidden group bg-white dark:bg-zinc-900 p-2 flex items-center justify-center shadow-sm"
                  >
                    <Image src={img.url} alt={img.alt || "Product image"} fill className="object-contain p-2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-xs text-zinc-400 italic">No gallery images linked. Use the form to link images.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

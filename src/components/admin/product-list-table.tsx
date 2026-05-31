"use client";

import { useState } from "react";
import Link from "next/link";
import { Edit, Trash2, Search, Plus, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { deleteProduct } from "@/actions/product.actions";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import Image from "next/image";

interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  basePrice: any;
  status: string;
  isFeatured: boolean;
  isTrending: boolean;
  category: { name: string };
  brand?: { name: string } | null;
  images: { url: string }[];
}

interface ProductListTableProps {
  initialProducts: ProductListItem[];
}

export function ProductListTable({ initialProducts }: ProductListTableProps) {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase()) ||
      p.category.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.brand?.name || "").toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === "" || p.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      const res = await deleteProduct(id);
      if (res.success) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        toast.success("Product deleted successfully!");
      } else {
        toast.error(res.error || "Failed to delete product");
      }
    } catch (err) {
      console.error(err);
      toast.error("An unexpected error occurred");
    } finally {
      setDeleting(false);
      setDeletingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PUBLISHED":
        return <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400 border-none">Published</Badge>;
      case "DRAFT":
        return <Badge variant="outline" className="text-zinc-500 border-zinc-200 dark:text-zinc-400">Draft</Badge>;
      case "PENDING_REVIEW":
        return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400 border-none">Pending Review</Badge>;
      case "ARCHIVED":
        return <Badge className="bg-zinc-100 text-zinc-800 dark:bg-zinc-850 dark:text-zinc-400 border-none">Archived</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-zinc-950 p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm">
        <div className="flex flex-1 flex-col sm:flex-row items-center gap-3 w-full">
          {/* Search bar */}
          <div className="relative w-full sm:max-w-xs">
            <Input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          </div>

          {/* Status filter dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold cursor-pointer text-zinc-700 dark:text-zinc-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="PENDING_REVIEW">Pending Review</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>

        <Link href="/admin/products/new" className="w-full sm:w-auto flex-shrink-0">
          <Button size="sm" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-1.5 h-9">
            <Plus className="h-4 w-4" /> Add Product
          </Button>
        </Link>
      </div>

      {/* Table */}
      <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm bg-white dark:bg-zinc-950">
        <Table>
          <TableHeader className="bg-zinc-50 dark:bg-zinc-900/60">
            <TableRow>
              <TableHead className="font-bold pl-5 w-12">Image</TableHead>
              <TableHead className="font-bold">Product Name</TableHead>
              <TableHead className="font-bold">Category</TableHead>
              <TableHead className="font-bold">Brand</TableHead>
              <TableHead className="font-bold text-right">Base Price</TableHead>
              <TableHead className="font-bold text-center">Badges</TableHead>
              <TableHead className="font-bold text-center">Status</TableHead>
              <TableHead className="font-bold text-right pr-5">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => {
                const mainImage = product.images[0]?.url || "/placeholder-product.png";
                const displayPrice = product.basePrice ? Number(product.basePrice) : 0;

                return (
                  <TableRow key={product.id}>
                    <TableCell className="pl-5">
                      <div className="relative h-10 w-10 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white p-1 flex items-center justify-center">
                        <Image src={mainImage} alt={product.name} fill className="object-contain p-0.5" />
                      </div>
                    </TableCell>
                    <TableCell className="font-bold text-zinc-900 dark:text-zinc-150 text-sm max-w-xs truncate">
                      <div className="flex flex-col">
                        <span>{product.name}</span>
                        <Link
                          href={`/products/${product.slug}`}
                          target="_blank"
                          className="text-[10px] text-zinc-400 hover:text-indigo-500 flex items-center gap-0.5 mt-0.5 font-medium"
                        >
                          View public page <ExternalLink className="h-2.5 w-2.5" />
                        </Link>
                      </div>
                    </TableCell>
                    <TableCell className="text-zinc-550 dark:text-zinc-400 text-xs font-semibold">
                      {product.category.name}
                    </TableCell>
                    <TableCell className="text-zinc-550 dark:text-zinc-400 text-xs">
                      {product.brand?.name || <span className="text-zinc-400 italic">None</span>}
                    </TableCell>
                    <TableCell className="text-right font-bold text-xs">
                      ₹{displayPrice.toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-wrap items-center justify-center gap-1">
                        {product.isFeatured && (
                          <Badge className="bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50 border border-indigo-150 dark:border-indigo-900 text-[9px] font-bold px-1.5 py-0">
                            Featured
                          </Badge>
                        )}
                        {product.isTrending && (
                          <Badge className="bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-450 hover:bg-amber-50 border border-amber-150 dark:border-amber-900 text-[9px] font-bold px-1.5 py-0">
                            Trending
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {getStatusBadge(product.status)}
                    </TableCell>
                    <TableCell className="text-right pr-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link href={`/admin/products/${product.id}/edit`}>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500 hover:text-zinc-800">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>

                        <AlertDialog>
                          <AlertDialogTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeletingId(product.id)}
                                className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            }
                          />
                          <AlertDialogContent className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl">
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the product, its
                                specifications, images, and associated affiliate store links.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel onClick={() => setDeletingId(null)}>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                disabled={deleting}
                                onClick={() => deletingId && handleDelete(deletingId)}
                                className="bg-red-600 hover:bg-red-700 text-white rounded-lg"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-xs text-zinc-450 italic">
                  No products found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

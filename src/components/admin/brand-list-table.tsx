"use client";

import { useState } from "react";
import Link from "next/link";
import { Edit, Trash2, Search, Plus, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { deleteBrand } from "@/actions/brand.actions";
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

interface BrandListItem {
  id: string;
  name: string;
  slug: string;
  logo?: string | null;
  website?: string | null;
  isActive: boolean;
  _count?: { products: number } | null;
}

interface BrandListTableProps {
  initialBrands: BrandListItem[];
}

export function BrandListTable({ initialBrands }: BrandListTableProps) {
  const [brands, setBrands] = useState(initialBrands);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredBrands = brands.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.slug.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      const res = await deleteBrand(id);
      if (res.success) {
        setBrands((prev) => prev.filter((b) => b.id !== id));
        toast.success("Brand deleted successfully!");
      } else {
        toast.error(res.error || "Failed to delete brand");
      }
    } catch (err) {
      console.error(err);
      toast.error("An unexpected error occurred");
    } finally {
      setDeleting(false);
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Add Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-zinc-950 p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm">
        <div className="relative w-full sm:max-w-xs">
          <Input
            placeholder="Search brands..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
        </div>
        <Link href="/admin/brands/new" className="w-full sm:w-auto">
          <Button size="sm" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-1.5 h-9">
            <Plus className="h-4 w-4" /> Add Brand
          </Button>
        </Link>
      </div>

      {/* Table */}
      <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm bg-white dark:bg-zinc-950">
        <Table>
          <TableHeader className="bg-zinc-50 dark:bg-zinc-900/60">
            <TableRow>
              <TableHead className="font-bold pl-5">Logo / Name</TableHead>
              <TableHead className="font-bold">Slug</TableHead>
              <TableHead className="font-bold">Website</TableHead>
              <TableHead className="font-bold text-center">Products</TableHead>
              <TableHead className="font-bold text-center">Status</TableHead>
              <TableHead className="font-bold text-right pr-5">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBrands.length > 0 ? (
              filteredBrands.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="pl-5 font-bold text-zinc-900 dark:text-zinc-150 text-sm">
                    <div className="flex items-center gap-3">
                      {b.logo ? (
                        <img
                          src={b.logo}
                          alt={`${b.name} logo`}
                          className="h-8 w-8 object-contain rounded-md border border-zinc-100 bg-white p-1"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 font-extrabold flex items-center justify-center text-xs">
                          {b.name.substring(0, 2).toUpperCase()}
                        </div>
                      )}
                      {b.name}
                    </div>
                  </TableCell>
                  <TableCell className="text-zinc-550 dark:text-zinc-400 text-xs font-mono">
                    {b.slug}
                  </TableCell>
                  <TableCell className="text-zinc-550 dark:text-zinc-400 text-xs">
                    {b.website ? (
                      <a
                        href={b.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-indigo-650 hover:underline inline-flex items-center gap-1"
                      >
                        Visit Website <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-zinc-400 italic">None</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center text-xs font-bold text-indigo-650 dark:text-indigo-400">
                    {b._count?.products || 0}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={b.isActive ? "default" : "outline"} className={
                      b.isActive
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400 border-none"
                        : "text-zinc-400 dark:text-zinc-650"
                    }>
                      {b.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-5">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link href={`/admin/brands/${b.id}/edit`}>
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
                              onClick={() => setDeletingId(b.id)}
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
                              This action cannot be undone. This will permanently delete the brand
                              and dissociate it from any products.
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
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-xs text-zinc-450 italic">
                  No brands found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

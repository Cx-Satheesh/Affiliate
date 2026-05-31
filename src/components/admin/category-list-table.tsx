"use client";

import { useState } from "react";
import Link from "next/link";
import { Edit, Trash2, Search, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { deleteCategory } from "@/actions/category.actions";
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

interface CategoryListItem {
  id: string;
  name: string;
  slug: string;
  icon?: string | null;
  sortOrder: number;
  isActive: boolean;
  parent?: { name: string } | null;
  _count?: { products: number } | null;
}

interface CategoryListTableProps {
  initialCategories: CategoryListItem[];
}

export function CategoryListTable({ initialCategories }: CategoryListTableProps) {
  const [categories, setCategories] = useState(initialCategories);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.slug.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      const res = await deleteCategory(id);
      if (res.success) {
        setCategories((prev) => prev.filter((c) => c.id !== id));
        toast.success("Category deleted successfully!");
      } else {
        toast.error(res.error || "Failed to delete category");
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
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
        </div>
        <Link href="/admin/categories/new" className="w-full sm:w-auto">
          <Button size="sm" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-1.5 h-9">
            <Plus className="h-4 w-4" /> Add Category
          </Button>
        </Link>
      </div>

      {/* Table */}
      <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm bg-white dark:bg-zinc-950">
        <Table>
          <TableHeader className="bg-zinc-50 dark:bg-zinc-900/60">
            <TableRow>
              <TableHead className="font-bold pl-5">Name</TableHead>
              <TableHead className="font-bold">Slug</TableHead>
              <TableHead className="font-bold">Parent Category</TableHead>
              <TableHead className="font-bold text-center">Sort Order</TableHead>
              <TableHead className="font-bold text-center">Products</TableHead>
              <TableHead className="font-bold text-center">Status</TableHead>
              <TableHead className="font-bold text-right pr-5">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCategories.length > 0 ? (
              filteredCategories.map((cat) => (
                <TableRow key={cat.id}>
                  <TableCell className="pl-5 font-bold text-zinc-900 dark:text-zinc-150 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-450 dark:text-zinc-500 text-xs">
                        {cat.icon || "📁"}
                      </span>
                      {cat.name}
                    </div>
                  </TableCell>
                  <TableCell className="text-zinc-550 dark:text-zinc-400 text-xs font-mono">
                    {cat.slug}
                  </TableCell>
                  <TableCell className="text-zinc-550 dark:text-zinc-400 text-xs">
                    {cat.parent?.name || <span className="text-zinc-400 italic">None (Root)</span>}
                  </TableCell>
                  <TableCell className="text-center text-xs font-semibold">
                    {cat.sortOrder}
                  </TableCell>
                  <TableCell className="text-center text-xs font-bold text-indigo-650 dark:text-indigo-400">
                    {cat._count?.products || 0}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={cat.isActive ? "default" : "outline"} className={
                      cat.isActive
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400 border-none"
                        : "text-zinc-400 dark:text-zinc-650"
                    }>
                      {cat.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-5">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link href={`/admin/categories/${cat.id}/edit`}>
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
                              onClick={() => setDeletingId(cat.id)}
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
                              This action cannot be undone. This will permanently delete the category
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
                <TableCell colSpan={7} className="text-center py-8 text-xs text-zinc-450 italic">
                  No categories found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

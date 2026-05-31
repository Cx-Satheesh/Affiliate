"use client";

import { useState } from "react";
import Link from "next/link";
import { Edit, Trash2, Search, Plus, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { deleteAffiliateSource } from "@/actions/affiliate.actions";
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

interface AffiliateSourceListItem {
  id: string;
  name: string;
  slug: string;
  logo?: string | null;
  website?: string | null;
  trackingId?: string | null;
  isActive: boolean;
  _count?: { affiliateLinks: number } | null;
}

interface AffiliateSourceListTableProps {
  initialSources: AffiliateSourceListItem[];
}

export function AffiliateSourceListTable({ initialSources }: AffiliateSourceListTableProps) {
  const [sources, setSources] = useState(initialSources);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredSources = sources.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.slug.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      const res = await deleteAffiliateSource(id);
      if (res.success) {
        setSources((prev) => prev.filter((s) => s.id !== id));
        toast.success("Affiliate source deleted successfully!");
      } else {
        toast.error(res.error || "Failed to delete affiliate source");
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
            placeholder="Search affiliate sources..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
        </div>
        <Link href="/admin/affiliate-sources/new" className="w-full sm:w-auto">
          <Button size="sm" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-1.5 h-9">
            <Plus className="h-4 w-4" /> Add Source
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
              <TableHead className="font-bold">Tracking ID</TableHead>
              <TableHead className="font-bold text-center">Linked Products</TableHead>
              <TableHead className="font-bold text-center">Status</TableHead>
              <TableHead className="font-bold text-right pr-5">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSources.length > 0 ? (
              filteredSources.map((source) => (
                <TableRow key={source.id}>
                  <TableCell className="pl-5 font-bold text-zinc-900 dark:text-zinc-150 text-sm">
                    <div className="flex items-center gap-3">
                      {source.logo ? (
                        <img
                          src={source.logo}
                          alt={`${source.name} logo`}
                          className="h-8 w-8 object-contain rounded-md border border-zinc-100 bg-white p-1"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 font-extrabold flex items-center justify-center text-xs">
                          {source.name.substring(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div>{source.name}</div>
                        {source.website && (
                          <a
                            href={source.website}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] text-zinc-400 hover:text-indigo-650 flex items-center gap-0.5 mt-0.5"
                          >
                            Visit Site <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-zinc-550 dark:text-zinc-400 text-xs font-mono">
                    {source.slug}
                  </TableCell>
                  <TableCell className="text-zinc-550 dark:text-zinc-400 text-xs font-mono">
                    {source.trackingId || <span className="text-zinc-400 italic">None</span>}
                  </TableCell>
                  <TableCell className="text-center text-xs font-bold text-indigo-650 dark:text-indigo-400">
                    {source._count?.affiliateLinks || 0}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={source.isActive ? "default" : "outline"} className={
                      source.isActive
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400 border-none"
                        : "text-zinc-400 dark:text-zinc-650"
                    }>
                      {source.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-5">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link href={`/admin/affiliate-sources/${source.id}/edit`}>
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
                              onClick={() => setDeletingId(source.id)}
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
                              This action cannot be undone. This will permanently delete the affiliate source
                              and remove any store product links pointing to it.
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
                  No affiliate sources found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

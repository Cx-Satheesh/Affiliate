"use client";

import { useState } from "react";
import Link from "next/link";
import { Edit, Trash2, Search, Plus, Calendar, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { deleteBlogPost } from "@/actions/blog.actions";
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
import { format } from "date-fns";

interface BlogPostListItem {
  id: string;
  title: string;
  slug: string;
  coverImage?: string | null;
  status: string;
  publishedAt?: Date | null;
  createdAt: Date;
  blogCategory?: { name: string } | null;
}

interface BlogListTableProps {
  initialPosts: BlogPostListItem[];
}

export function BlogListTable({ initialPosts }: BlogListTableProps) {
  const [posts, setPosts] = useState(initialPosts);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredPosts = posts.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.slug.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      const res = await deleteBlogPost(id);
      if (res.success) {
        setPosts((prev) => prev.filter((p) => p.id !== id));
        toast.success("Blog article deleted successfully!");
      } else {
        toast.error(res.error || "Failed to delete blog article");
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
        return (
          <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400 border-none">
            Published
          </Badge>
        );
      case "ARCHIVED":
        return (
          <Badge variant="outline" className="text-zinc-400 border-zinc-200 dark:border-zinc-800">
            Archived
          </Badge>
        );
      default:
        return (
          <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-950/20 dark:text-amber-400 border-none">
            Draft
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Add Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-zinc-950 p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm">
        <div className="relative w-full sm:max-w-xs">
          <Input
            placeholder="Search articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
        </div>
        <Link href="/admin/blog/new" className="w-full sm:w-auto">
          <Button size="sm" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-1.5 h-9">
            <Plus className="h-4 w-4" /> New Article
          </Button>
        </Link>
      </div>

      {/* Table */}
      <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm bg-white dark:bg-zinc-950">
        <Table>
          <TableHeader className="bg-zinc-50 dark:bg-zinc-900/60">
            <TableRow>
              <TableHead className="font-bold pl-5">Cover / Title</TableHead>
              <TableHead className="font-bold">Slug</TableHead>
              <TableHead className="font-bold">Blog Category</TableHead>
              <TableHead className="font-bold text-center">Status</TableHead>
              <TableHead className="font-bold">Published Date</TableHead>
              <TableHead className="font-bold text-right pr-5">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPosts.length > 0 ? (
              filteredPosts.map((post) => (
                <TableRow key={post.id}>
                  <TableCell className="pl-5 font-bold text-zinc-900 dark:text-zinc-150 text-sm">
                    <div className="flex items-center gap-3">
                      {post.coverImage ? (
                        <img
                          src={post.coverImage}
                          alt={`${post.title} cover`}
                          className="h-10 w-16 object-cover rounded-md border border-zinc-150 bg-white"
                        />
                      ) : (
                        <div className="h-10 w-16 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-extrabold flex items-center justify-center text-[10px]">
                          NO COVER
                        </div>
                      )}
                      <div className="max-w-xs truncate" title={post.title}>
                        {post.title}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-zinc-550 dark:text-zinc-400 text-xs font-mono">
                    {post.slug}
                  </TableCell>
                  <TableCell className="text-zinc-550 dark:text-zinc-400 text-xs font-bold">
                    {post.blogCategory?.name || <span className="text-zinc-400 italic">None</span>}
                  </TableCell>
                  <TableCell className="text-center">
                    {getStatusBadge(post.status)}
                  </TableCell>
                  <TableCell className="text-zinc-550 dark:text-zinc-400 text-xs flex items-center gap-1 mt-3">
                    <Calendar className="h-3 w-3 text-zinc-400" />
                    {post.publishedAt
                      ? format(new Date(post.publishedAt), "dd MMM yyyy")
                      : "Not published"}
                  </TableCell>
                  <TableCell className="text-right pr-5">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link href={`/blog/${post.slug}`} target="_blank">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500 hover:text-zinc-800">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>

                      <Link href={`/admin/blog/${post.id}/edit`}>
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
                              onClick={() => setDeletingId(post.id)}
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
                              This action cannot be undone. This will permanently delete the blog article
                              and take it down from the website.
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
                  No blog posts found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

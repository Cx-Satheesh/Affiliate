"use client";

import { useState } from "react";
import Link from "next/link";
import { Edit, Trash2, Search, Plus, Calendar, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { deleteUser } from "@/actions/user.actions";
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

interface UserListItem {
  id: string;
  name?: string | null;
  email: string;
  role: string;
  isActive: boolean;
  image?: string | null;
  createdAt: Date;
}

interface UserListTableProps {
  initialUsers: UserListItem[];
  currentUserId?: string;
}

export function UserListTable({ initialUsers, currentUserId }: UserListTableProps) {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredUsers = users.filter((u) =>
    (u.name || "").toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    if (id === currentUserId) {
      toast.error("You cannot delete your own account");
      return;
    }

    setDeleting(true);
    try {
      const res = await deleteUser(id);
      if (res.success) {
        setUsers((prev) => prev.filter((u) => u.id !== id));
        toast.success("User deleted successfully!");
      } else {
        toast.error(res.error || "Failed to delete user");
      }
    } catch (err) {
      console.error(err);
      toast.error("An unexpected error occurred");
    } finally {
      setDeleting(false);
      setDeletingId(null);
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "SUPER_ADMIN":
        return <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-950/30 dark:text-rose-400 border-none">Super Admin</Badge>;
      case "ADMIN":
        return <Badge className="bg-indigo-100 text-indigo-850 dark:bg-indigo-950/30 dark:text-indigo-400 border-none">Admin</Badge>;
      case "EDITOR":
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-950/20 dark:text-blue-400 border-none">Editor</Badge>;
      default:
        return <Badge variant="outline" className="text-zinc-500 border-zinc-200 dark:border-zinc-800">Viewer</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Add Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-zinc-950 p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm">
        <div className="relative w-full sm:max-w-xs">
          <Input
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
        </div>
        <Link href="/admin/users/new" className="w-full sm:w-auto">
          <Button size="sm" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-1.5 h-9">
            <Plus className="h-4 w-4" /> Add User
          </Button>
        </Link>
      </div>

      {/* Table */}
      <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm bg-white dark:bg-zinc-950">
        <Table>
          <TableHeader className="bg-zinc-50 dark:bg-zinc-900/60">
            <TableRow>
              <TableHead className="font-bold pl-5">User</TableHead>
              <TableHead className="font-bold">Role</TableHead>
              <TableHead className="font-bold text-center">Status</TableHead>
              <TableHead className="font-bold">Joined Date</TableHead>
              <TableHead className="font-bold text-right pr-5">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="pl-5 font-bold text-zinc-900 dark:text-zinc-150 text-sm">
                    <div className="flex items-center gap-3">
                      {u.image ? (
                        <img
                          src={u.image}
                          alt={`${u.name}'s avatar`}
                          className="h-9 w-9 rounded-full object-cover border border-zinc-150"
                        />
                      ) : (
                        <div className="h-9 w-9 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 font-extrabold flex items-center justify-center text-xs">
                          {(u.name || u.email).substring(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-1.5">
                          {u.name || <span className="text-zinc-400 italic">No name</span>}
                          {u.id === currentUserId && (
                            <Badge className="bg-zinc-100 text-zinc-650 dark:bg-zinc-850 dark:text-zinc-300 text-[8px] px-1 py-0 border-none font-bold">You</Badge>
                          )}
                        </div>
                        <div className="text-xs text-zinc-400 font-normal">{u.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-zinc-550 dark:text-zinc-400 text-xs">
                    {getRoleBadge(u.role)}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={u.isActive ? "default" : "outline"} className={
                      u.isActive
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400 border-none"
                        : "text-zinc-400 dark:text-zinc-650"
                    }>
                      {u.isActive ? "Active" : "Suspended"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-zinc-550 dark:text-zinc-400 text-xs mt-3">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-zinc-400" />
                      {format(new Date(u.createdAt), "dd MMM yyyy")}
                    </div>
                  </TableCell>
                  <TableCell className="text-right pr-5">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link href={`/admin/users/${u.id}/edit`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500 hover:text-zinc-800">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>

                      {u.id !== currentUserId && (
                        <AlertDialog>
                          <AlertDialogTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeletingId(u.id)}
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
                                This action cannot be undone. This will permanently delete the user account
                                and invalidate their access sessions.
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
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-xs text-zinc-450 italic">
                  No users found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

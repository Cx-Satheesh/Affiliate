"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createUser, updateUser } from "@/actions/user.actions";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

interface UserFormProps {
  user?: {
    id: string;
    name?: string | null;
    email: string;
    role: string;
    isActive: boolean;
  };
}

export function UserForm({ user }: UserFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const isEdit = !!user;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const formData = new FormData(e.currentTarget);
    if (isEdit) {
      formData.set("isActive", formData.get("isActive") === "on" ? "true" : "false");
    }

    try {
      const res = isEdit
        ? await updateUser(user.id, formData)
        : await createUser(formData);

      if (res.success) {
        toast.success(isEdit ? "User updated successfully!" : "User created successfully!");
        router.push("/admin/users");
        router.refresh();
      } else {
        toast.error(res.error || "Failed to save user");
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
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Name */}
        <div className="space-y-1.5 col-span-2">
          <Label htmlFor="name" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
            Full Name *
          </Label>
          <Input
            id="name"
            name="name"
            defaultValue={user?.name || ""}
            required
            placeholder="e.g. Satheesh Kumar"
            className="h-10"
          />
          {errors.name && <p className="text-[10px] text-red-500 font-semibold">{errors.name[0]}</p>}
        </div>

        {/* Email */}
        <div className="space-y-1.5 col-span-2">
          <Label htmlFor="email" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
            Email Address *
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={user?.email || ""}
            required
            disabled={isEdit} // Prevent changing email on edit
            placeholder="e.g. satheesh@example.com"
            className="h-10 disabled:bg-zinc-50 dark:disabled:bg-zinc-900"
          />
          {errors.email && <p className="text-[10px] text-red-500 font-semibold">{errors.email[0]}</p>}
        </div>

        {/* Password (Only on Create) */}
        {!isEdit && (
          <div className="space-y-1.5 col-span-2">
            <Label htmlFor="password" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
              Account Password *
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              placeholder="Minimum 8 characters"
              className="h-10"
            />
            {errors.password && <p className="text-[10px] text-red-500 font-semibold">{errors.password[0]}</p>}
          </div>
        )}

        {/* Role Selection */}
        <div className="space-y-1.5 col-span-2 md:col-span-1">
          <Label htmlFor="role" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
            Platform Role
          </Label>
          <select
            id="role"
            name="role"
            defaultValue={user?.role || "VIEWER"}
            className="w-full h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="SUPER_ADMIN">Super Admin</option>
            <option value="ADMIN">Admin</option>
            <option value="EDITOR">Editor</option>
            <option value="VIEWER">Viewer</option>
          </select>
        </div>

        {/* Status Toggle (Only on Edit) */}
        {isEdit && (
          <div className="col-span-2 flex items-center gap-2 pt-2">
            <input
              id="isActive"
              name="isActive"
              type="checkbox"
              defaultChecked={user.isActive}
              className="h-4.5 w-4.5 rounded border-zinc-200 dark:border-zinc-800 accent-indigo-650 cursor-pointer"
            />
            <Label htmlFor="isActive" className="text-xs font-bold text-zinc-700 dark:text-zinc-300 cursor-pointer">
              Account is active (Uncheck to suspend logins)
            </Label>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="border-t border-zinc-150 dark:border-zinc-800 pt-6 flex items-center justify-between gap-4">
        <Link href="/admin/users">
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
          {isEdit ? "Update User" : "Create User"}
        </Button>
      </div>
    </form>
  );
}

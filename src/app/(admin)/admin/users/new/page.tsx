import Link from "next/link";
import { UserForm } from "@/components/admin/user-form";
import { ChevronRight, Users } from "lucide-react";

export default function NewUserPage() {
  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
        <Link href="/admin" className="hover:text-indigo-650 transition-colors">Admin</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/admin/users" className="hover:text-indigo-650 transition-colors">Users</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">New User</span>
      </nav>

      {/* Header */}
      <div className="border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <Users className="h-6 w-6 text-indigo-500" /> Create User Account
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Provision a new administrator or editor account
        </p>
      </div>

      {/* Form */}
      <UserForm />
    </div>
  );
}

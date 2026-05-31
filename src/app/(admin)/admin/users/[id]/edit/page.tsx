import Link from "next/link";
import { notFound } from "next/navigation";
import { userRepository } from "@/repositories/user.repository";
import { UserForm } from "@/components/admin/user-form";
import { ChevronRight, Users } from "lucide-react";

interface EditUserPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditUserPage({ params }: EditUserPageProps) {
  const resolvedParams = await params;
  const user = await userRepository.findById(resolvedParams.id);

  if (!user) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
        <Link href="/admin" className="hover:text-indigo-650 transition-colors">Admin</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/admin/users" className="hover:text-indigo-650 transition-colors">Users</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Edit User</span>
      </nav>

      {/* Header */}
      <div className="border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <Users className="h-6 w-6 text-indigo-500" /> Edit User: {user.name || user.email}
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Modify account roles, status, and metadata fields
        </p>
      </div>

      {/* Form */}
      <UserForm user={user} />
    </div>
  );
}

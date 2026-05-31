import Link from "next/link";
import { notFound } from "next/navigation";
import { brandRepository } from "@/repositories/brand.repository";
import { BrandForm } from "@/components/admin/brand-form";
import { ChevronRight, Award } from "lucide-react";

interface EditBrandPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditBrandPage({ params }: EditBrandPageProps) {
  const resolvedParams = await params;
  const brand = await brandRepository.findById(resolvedParams.id);

  if (!brand) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
        <Link href="/admin" className="hover:text-indigo-650 transition-colors">Admin</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/admin/brands" className="hover:text-indigo-650 transition-colors">Brands</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Edit Brand</span>
      </nav>

      {/* Header */}
      <div className="border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <Award className="h-6 w-6 text-indigo-500" /> Edit Brand: {brand.name}
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Modify brand properties and options
        </p>
      </div>

      {/* Form */}
      <BrandForm brand={brand} />
    </div>
  );
}

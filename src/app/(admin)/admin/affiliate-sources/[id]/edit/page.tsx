import Link from "next/link";
import { notFound } from "next/navigation";
import { affiliateRepository } from "@/repositories/affiliate.repository";
import { AffiliateSourceForm } from "@/components/admin/affiliate-source-form";
import { ChevronRight, Share2 } from "lucide-react";

interface EditAffiliateSourcePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditAffiliateSourcePage({ params }: EditAffiliateSourcePageProps) {
  const resolvedParams = await params;
  const source = await affiliateRepository.findSourceById(resolvedParams.id);

  if (!source) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
        <Link href="/admin" className="hover:text-indigo-650 transition-colors">Admin</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/admin/affiliate-sources" className="hover:text-indigo-650 transition-colors">Affiliate Sources</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Edit Source</span>
      </nav>

      {/* Header */}
      <div className="border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <Share2 className="h-6 w-6 text-indigo-500" /> Edit Affiliate Source: {source.name}
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Modify configuration credentials, tracking params, and logo properties
        </p>
      </div>

      {/* Form */}
      <AffiliateSourceForm source={source} />
    </div>
  );
}

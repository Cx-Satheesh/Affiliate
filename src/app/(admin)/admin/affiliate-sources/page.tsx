import Link from "next/link";
import { affiliateRepository } from "@/repositories/affiliate.repository";
import { AffiliateSourceListTable } from "@/components/admin/affiliate-source-list-table";
import { ChevronRight, Share2 } from "lucide-react";

export default async function AdminAffiliateSourcesPage() {
  const sources = await affiliateRepository.findAllSources();

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
        <Link href="/admin" className="hover:text-indigo-650 transition-colors">Admin</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Affiliate Sources</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Share2 className="h-6 w-6 text-indigo-500" /> Affiliate Source Management
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Configure integration settings, API keys, and tracking parameters for networks
          </p>
        </div>
      </div>

      {/* List Table */}
      <AffiliateSourceListTable initialSources={sources} />
    </div>
  );
}

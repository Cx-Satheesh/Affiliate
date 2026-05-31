import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 mb-6 font-semibold">
        <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Terms of Service</span>
      </nav>

      <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-50">Terms of Service</h1>
      <p className="text-xs text-zinc-400">Last updated: May 31, 2026</p>

      <div className="text-sm text-zinc-600 dark:text-zinc-350 space-y-4 leading-relaxed">
        <p>
          Welcome to AffiliatePro. By accessing or using our website, you agree to comply with and be bound by the following terms and conditions of use.
        </p>

        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 pt-4">1. Use of Content</h2>
        <p>
          All product data, specifications, images, and prices are collected from public web resources. While we try to maintain precise, up-to-date values, we do not warrant the absolute accuracy or availability of any item. Product values may change on retailer sites.
        </p>

        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 pt-4">2. Liability</h2>
        <p>
          AffiliatePro is not responsible for any transaction, shipping issues, returns, or product defects occurring on external retailer sites. Any purchase you make is strictly between you and the respective merchant.
        </p>
      </div>
    </div>
  );
}

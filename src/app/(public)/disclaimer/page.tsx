import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function DisclaimerPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 mb-6 font-semibold">
        <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Affiliate Disclaimer</span>
      </nav>

      <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-50">Affiliate Disclaimer</h1>
      <p className="text-xs text-zinc-400">Last updated: May 31, 2026</p>

      <div className="text-sm text-zinc-600 dark:text-zinc-350 space-y-4 leading-relaxed">
        <p>
          In compliance with advertising guidelines and consumer protection regulations, please read the following affiliate disclosure.
        </p>

        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 pt-4">1. Referral Commissions</h2>
        <p>
          AffiliatePro is a professional product review and comparison website. We display outbound affiliate links. If you click on a store deal and purchase the product, the merchant pays us a small commission for sending a customer to their site.
        </p>
        <p>
          This referral fee is paid directly by the retail store and <strong>does not add any extra cost</strong> to your purchase price.
        </p>

        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 pt-4">2. Unbiased Reviews</h2>
        <p>
          We write reviews and compare prices based on objective data. The presence of an affiliate link does not constitute an endorsement, nor does the potential for commission influence which product we rank as lowest price or best value.
        </p>
      </div>
    </div>
  );
}

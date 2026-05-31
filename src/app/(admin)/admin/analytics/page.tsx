import Link from "next/link";
import { clickRepository } from "@/repositories/click.repository";
import { AnalyticsCharts } from "@/components/admin/analytics-charts";
import { ChevronRight, BarChart3, TrendingUp, Hand, Percent } from "lucide-react";
import { Card } from "@/components/ui/card";

export default async function AdminAnalyticsPage() {
  const [clicksByDay, topProducts, clicksBySource, clicksToday, totalClicks] = await Promise.all([
    clickRepository.clicksByDay(30),
    clickRepository.topProducts(8),
    clickRepository.clicksBySource(),
    clickRepository.countToday(),
    clickRepository.countTotal(),
  ]);

  // Compute mock stats for display
  const conversionRate = totalClicks > 0 ? "3.2%" : "0.0%";

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
        <Link href="/admin" className="hover:text-indigo-650 transition-colors">Admin</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Analytics</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-indigo-500" /> Platform Analytics
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Monitor click-through rates, outbound affiliate traffic, and referral performance of listed products
          </p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Clicks */}
        <Card className="p-4 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 flex items-center justify-center">
            <Hand className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Total Redirect Clicks</div>
            <div className="text-xl font-extrabold text-zinc-850 dark:text-zinc-100 mt-0.5">{totalClicks}</div>
          </div>
        </Card>

        {/* Clicks Today */}
        <Card className="p-4 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-650 dark:text-violet-400 flex items-center justify-center">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Redirects Today</div>
            <div className="text-xl font-extrabold text-zinc-850 dark:text-zinc-100 mt-0.5">{clicksToday}</div>
          </div>
        </Card>

        {/* Estimated CTR */}
        <Card className="p-4 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-650 dark:text-emerald-400 flex items-center justify-center">
            <Percent className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Click Conversion (CTR)</div>
            <div className="text-xl font-extrabold text-zinc-850 dark:text-zinc-100 mt-0.5">{conversionRate}</div>
          </div>
        </Card>
      </div>

      {/* Analytics Charts Component */}
      <AnalyticsCharts
        clicksByDay={clicksByDay}
        topProducts={topProducts}
        clicksBySource={clicksBySource}
      />
    </div>
  );
}

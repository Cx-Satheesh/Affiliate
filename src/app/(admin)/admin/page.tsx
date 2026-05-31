import prisma from "@/lib/prisma";
import { clickRepository } from "@/repositories/click.repository";
import { productRepository } from "@/repositories/product.repository";
import { categoryRepository } from "@/repositories/category.repository";
import { brandRepository } from "@/repositories/brand.repository";
import {
  Package,
  FolderTree,
  MousePointerClick,
  Tags,
  TrendingUp,
  UserCheck,
  Globe,
  Activity
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";

export default async function AdminDashboardPage() {
  // Query metrics in parallel
  const [
    totalProducts,
    totalCategories,
    totalBrands,
    totalClicks,
    clicksToday,
    topClicked,
    clicksBySource,
    recentLogs,
  ] = await Promise.all([
    productRepository.count(),
    categoryRepository.count(),
    brandRepository.count(),
    clickRepository.countTotal(),
    clickRepository.countToday(),
    clickRepository.topProducts(5),
    clickRepository.clicksBySource(),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { user: true },
    }),
  ]);

  const stats = [
    {
      title: "Total Products",
      value: totalProducts,
      description: "Imported and cataloged products",
      icon: Package,
      color: "text-blue-500 bg-blue-50 dark:bg-blue-950/20",
    },
    {
      title: "Categories",
      value: totalCategories,
      description: "Active shopping categories",
      icon: FolderTree,
      color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20",
    },
    {
      title: "Total Clicks",
      value: totalClicks,
      description: "All outbound affiliate clicks",
      icon: MousePointerClick,
      color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20",
    },
    {
      title: "Clicks Today",
      value: clicksToday,
      description: "Outbound clicks today",
      icon: TrendingUp,
      color: "text-amber-500 bg-amber-50 dark:bg-amber-950/20",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
          Admin Dashboard
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Overview of catalog performance, click metrics, and recent administrative actions
        </p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm rounded-2xl overflow-hidden hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 p-5">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  {stat.title}
                </CardTitle>
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${stat.color}`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
              </CardHeader>
              <CardContent className="p-5 pt-0">
                <div className="text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">
                  {stat.value.toLocaleString("en-IN")}
                </div>
                <p className="text-[10px] text-zinc-450 dark:text-zinc-500 font-semibold mt-1">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Clicked Products */}
        <Card className="lg:col-span-2 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm rounded-2xl">
          <CardHeader className="p-5 pb-3">
            <CardTitle className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <TrendingUp className="h-4.5 w-4.5 text-indigo-500" /> Top Clicked Products
            </CardTitle>
            <CardDescription className="text-xs">
              Products with the most outbound referral link clicks
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {topClicked.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-5 font-bold">Product Name</TableHead>
                    <TableHead className="font-bold text-right pr-5">Clicks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topClicked.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="pl-5 font-semibold text-xs truncate max-w-sm">
                        <Link href={`/products/${item.slug}`} className="hover:text-indigo-600 transition-colors">
                          {item.name}
                        </Link>
                      </TableCell>
                      <TableCell className="text-right pr-5 text-xs font-bold text-zinc-900 dark:text-zinc-150">
                        {item.clicks}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="p-5 text-center text-xs text-zinc-400 italic">No clicks recorded yet</div>
            )}
          </CardContent>
        </Card>

        {/* Clicks by Source */}
        <Card className="lg:col-span-1 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm rounded-2xl">
          <CardHeader className="p-5 pb-3">
            <CardTitle className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Globe className="h-4.5 w-4.5 text-indigo-500" /> Clicks by Retailer
            </CardTitle>
            <CardDescription className="text-xs">
              Affiliate traffic distribution across retailers
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {clicksBySource.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-5 font-bold">Retailer</TableHead>
                    <TableHead className="font-bold text-right pr-5">Clicks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {clicksBySource.map((item) => (
                    <TableRow key={item.source}>
                      <TableCell className="pl-5 font-semibold text-xs">
                        {item.source}
                      </TableCell>
                      <TableCell className="text-right pr-5 text-xs font-bold text-zinc-900 dark:text-zinc-150">
                        {item.clicks}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="p-5 text-center text-xs text-zinc-400 italic">No clicks recorded yet</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Audit Logs */}
      <Card className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm rounded-2xl">
        <CardHeader className="p-5 pb-3">
          <CardTitle className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Activity className="h-4.5 w-4.5 text-indigo-500" /> Recent Administrative Activity
          </CardTitle>
          <CardDescription className="text-xs">
            Audit trail of the most recent catalog modifications
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {recentLogs.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5 font-bold">Action</TableHead>
                  <TableHead className="font-bold">Entity</TableHead>
                  <TableHead className="font-bold">ID / Slug</TableHead>
                  <TableHead className="font-bold">Performed By</TableHead>
                  <TableHead className="font-bold text-right pr-5">Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="pl-5">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        log.action === "CREATE"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400"
                          : log.action === "UPDATE"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-400"
                          : "bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400"
                      }`}>
                        {log.action}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      {log.entity}
                    </TableCell>
                    <TableCell className="text-xs text-zinc-550 dark:text-zinc-400 font-mono truncate max-w-[150px]" title={log.entityId}>
                      {log.entityId}
                    </TableCell>
                    <TableCell className="text-xs text-zinc-600 dark:text-zinc-400">
                      {log.user?.name || "System"}
                    </TableCell>
                    <TableCell className="text-right pr-5 text-xs text-zinc-400">
                      {new Date(log.createdAt).toLocaleString("en-IN", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="p-5 text-center text-xs text-zinc-400 italic">No activity recorded yet</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

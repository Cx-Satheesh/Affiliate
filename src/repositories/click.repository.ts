// ============================================================================
// Click Repository
// ============================================================================

import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const clickRepository = {
  async create(data: Prisma.ClickCreateInput) {
    return prisma.click.create({ data });
  },

  async countByProduct(productId: string) {
    return prisma.click.count({ where: { productId } });
  },

  async countBySource(sourceId: string) {
    return prisma.click.count({
      where: { affiliateLink: { sourceId } },
    });
  },

  async countToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return prisma.click.count({
      where: { createdAt: { gte: today } },
    });
  },

  async countTotal() {
    return prisma.click.count();
  },

  // Clicks grouped by day (last N days)
  async clicksByDay(days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const clicks = await prisma.click.groupBy({
      by: ["createdAt"],
      where: { createdAt: { gte: startDate } },
      _count: { _all: true },
    });

    // Aggregate by date string
    const byDay: Record<string, number> = {};
    clicks.forEach((c) => {
      const dateStr = c.createdAt.toISOString().split("T")[0];
      byDay[dateStr] = (byDay[dateStr] || 0) + c._count._all;
    });

    return Object.entries(byDay)
      .map(([date, count]) => ({ date, clicks: count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  },

  // Top clicked products
  async topProducts(limit = 10) {
    const result = await prisma.click.groupBy({
      by: ["productId"],
      _count: { _all: true },
      orderBy: { _count: { productId: "desc" } },
      take: limit,
    });

    const productIds = result.map((r) => r.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name: true, slug: true },
    });

    return result.map((r) => {
      const product = products.find((p) => p.id === r.productId);
      return {
        id: r.productId,
        name: product?.name || "Unknown",
        slug: product?.slug || "",
        clicks: r._count._all,
      };
    });
  },

  // Clicks by source
  async clicksBySource() {
    const links = await prisma.click.findMany({
      where: { affiliateLinkId: { not: null } },
      select: {
        affiliateLink: {
          select: { source: { select: { name: true } } },
        },
      },
    });

    const bySource: Record<string, number> = {};
    links.forEach((c) => {
      const name = c.affiliateLink?.source.name || "Direct";
      bySource[name] = (bySource[name] || 0) + 1;
    });

    return Object.entries(bySource)
      .map(([source, clicks]) => ({ source, clicks }))
      .sort((a, b) => b.clicks - a.clicks);
  },
};

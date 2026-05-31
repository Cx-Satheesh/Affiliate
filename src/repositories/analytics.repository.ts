// ============================================================================
// Analytics Repository
// ============================================================================

import prisma from "@/lib/prisma";

export const analyticsRepository = {
  async getOrCreate(date: Date) {
    const dateOnly = new Date(date.toISOString().split("T")[0]);
    return prisma.analytics.upsert({
      where: { date: dateOnly },
      create: { date: dateOnly },
      update: {},
    });
  },

  async incrementPageViews(date: Date) {
    const dateOnly = new Date(date.toISOString().split("T")[0]);
    return prisma.analytics.upsert({
      where: { date: dateOnly },
      create: { date: dateOnly, pageViews: 1 },
      update: { pageViews: { increment: 1 } },
    });
  },

  async getRange(startDate: Date, endDate: Date) {
    return prisma.analytics.findMany({
      where: {
        date: { gte: startDate, lte: endDate },
      },
      orderBy: { date: "asc" },
    });
  },
};

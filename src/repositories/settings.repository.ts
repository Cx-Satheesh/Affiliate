// ============================================================================
// Settings Repository
// ============================================================================

import prisma from "@/lib/prisma";

export const settingsRepository = {
  async get(key: string) {
    const setting = await prisma.settings.findUnique({ where: { key } });
    return setting?.value;
  },

  async set(key: string, value: unknown, group = "general") {
    return prisma.settings.upsert({
      where: { key },
      create: { key, value: value as never, group },
      update: { value: value as never },
    });
  },

  async getGroup(group: string) {
    const settings = await prisma.settings.findMany({
      where: { group },
    });
    return settings.reduce(
      (acc, s) => {
        acc[s.key] = s.value;
        return acc;
      },
      {} as Record<string, unknown>
    );
  },

  async getAll() {
    return prisma.settings.findMany({ orderBy: { group: "asc" } });
  },

  // Audit log
  async createAuditLog(data: {
    action: string;
    entity: string;
    entityId: string;
    changes?: unknown;
    userId?: string;
    ipAddress?: string;
  }) {
    return prisma.auditLog.create({
      data: {
        ...data,
        changes: data.changes as never,
      },
    });
  },

  async getAuditLogs(params?: {
    entity?: string;
    userId?: string;
    page?: number;
    limit?: number;
  }) {
    const page = params?.page || 1;
    const limit = params?.limit || 50;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (params?.entity) where.entity = params.entity;
    if (params?.userId) where.userId = params.userId;

    const [data, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: { user: { select: { name: true, email: true } } },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    };
  },
};

// ============================================================================
// Media Repository
// ============================================================================

import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const mediaRepository = {
  async findMany(params?: {
    where?: Prisma.MediaWhereInput;
    page?: number;
    limit?: number;
  }) {
    const page = params?.page || 1;
    const limit = params?.limit || 24;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.media.findMany({
        where: params?.where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.media.count({ where: params?.where }),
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

  async findById(id: string) {
    return prisma.media.findUnique({ where: { id } });
  },

  async create(data: Prisma.MediaCreateInput) {
    return prisma.media.create({ data });
  },

  async update(id: string, data: Prisma.MediaUpdateInput) {
    return prisma.media.update({ where: { id }, data });
  },

  async delete(id: string) {
    return prisma.media.delete({ where: { id } });
  },
};

// ============================================================================
// Product Repository
// ============================================================================

import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { ITEMS_PER_PAGE } from "@/lib/constants";

export const productRepository = {
  // Find all with filtering, sorting, and pagination
  async findMany(params: {
    where?: Prisma.ProductWhereInput;
    orderBy?: Prisma.ProductOrderByWithRelationInput;
    page?: number;
    limit?: number;
    include?: Prisma.ProductInclude;
  }) {
    const page = params.page || 1;
    const limit = params.limit || ITEMS_PER_PAGE;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.product.findMany({
        where: params.where,
        orderBy: params.orderBy || { createdAt: "desc" },
        skip,
        take: limit,
        include: params.include || {
          category: true,
          brand: true,
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          affiliateLinks: {
            include: { source: true },
            where: { isAvailable: true },
            orderBy: { currentPrice: "asc" },
          },
        },
      }),
      prisma.product.count({ where: params.where }),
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

  // Find by slug with full relations
  async findBySlug(slug: string) {
    return prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        brand: true,
        images: { orderBy: { sortOrder: "asc" } },
        specifications: { orderBy: { sortOrder: "asc" } },
        affiliateLinks: {
          include: { source: true },
          orderBy: { currentPrice: "asc" },
        },
      },
    });
  },

  // Find by ID with relations
  async findById(id: string) {
    return prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        brand: true,
        images: { orderBy: { sortOrder: "asc" } },
        specifications: { orderBy: { sortOrder: "asc" } },
        affiliateLinks: {
          include: { source: true },
          orderBy: { currentPrice: "asc" },
        },
      },
    });
  },

  // Create product
  async create(data: Prisma.ProductCreateInput) {
    return prisma.product.create({
      data,
      include: {
        category: true,
        brand: true,
        images: true,
        specifications: true,
        affiliateLinks: { include: { source: true } },
      },
    });
  },

  // Update product
  async update(id: string, data: Prisma.ProductUpdateInput) {
    return prisma.product.update({
      where: { id },
      data,
      include: {
        category: true,
        brand: true,
        images: true,
        specifications: true,
        affiliateLinks: { include: { source: true } },
      },
    });
  },

  // Delete product
  async delete(id: string) {
    return prisma.product.delete({ where: { id } });
  },

  // Bulk update status
  async bulkUpdateStatus(ids: string[], status: string) {
    return prisma.product.updateMany({
      where: { id: { in: ids } },
      data: { status: status as never },
    });
  },

  // Featured products
  async findFeatured(limit = 8) {
    return prisma.product.findMany({
      where: { isFeatured: true, status: "PUBLISHED" },
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        brand: true,
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        affiliateLinks: {
          include: { source: true },
          where: { isAvailable: true },
          orderBy: { currentPrice: "asc" },
          take: 1,
        },
      },
    });
  },

  // Trending products
  async findTrending(limit = 8) {
    return prisma.product.findMany({
      where: { isTrending: true, status: "PUBLISHED" },
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        brand: true,
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        affiliateLinks: {
          include: { source: true },
          where: { isAvailable: true },
          orderBy: { currentPrice: "asc" },
          take: 1,
        },
      },
    });
  },

  // Recently added
  async findRecent(limit = 8) {
    return prisma.product.findMany({
      where: { status: "PUBLISHED" },
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        brand: true,
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        affiliateLinks: {
          include: { source: true },
          where: { isAvailable: true },
          orderBy: { currentPrice: "asc" },
          take: 1,
        },
      },
    });
  },

  // Related products (same category, excluding current)
  async findRelated(productId: string, categoryId: string, limit = 4) {
    return prisma.product.findMany({
      where: {
        categoryId,
        status: "PUBLISHED",
        id: { not: productId },
      },
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        brand: true,
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        affiliateLinks: {
          include: { source: true },
          where: { isAvailable: true },
          orderBy: { currentPrice: "asc" },
          take: 1,
        },
      },
    });
  },

  // Search products
  async search(query: string, limit = 10) {
    return prisma.product.findMany({
      where: {
        status: "PUBLISHED",
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
          { shortDescription: { contains: query, mode: "insensitive" } },
        ],
      },
      take: limit,
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
    });
  },

  // Count by status (for admin dashboard)
  async countByStatus() {
    const counts = await prisma.product.groupBy({
      by: ["status"],
      _count: { _all: true },
    });
    return counts.reduce(
      (acc, curr) => {
        acc[curr.status] = curr._count._all;
        return acc;
      },
      {} as Record<string, number>
    );
  },

  // Total count
  async count(where?: Prisma.ProductWhereInput) {
    return prisma.product.count({ where });
  },
};

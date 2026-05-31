// ============================================================================
// Blog Repository
// ============================================================================

import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { ITEMS_PER_PAGE } from "@/lib/constants";

export const blogRepository = {
  async findMany(params?: {
    where?: Prisma.BlogPostWhereInput;
    page?: number;
    limit?: number;
  }) {
    const page = params?.page || 1;
    const limit = params?.limit || ITEMS_PER_PAGE;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.blogPost.findMany({
        where: params?.where,
        orderBy: { publishedAt: "desc" },
        skip,
        take: limit,
        include: {
          blogCategory: true,
          category: true,
        },
      }),
      prisma.blogPost.count({ where: params?.where }),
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

  async findBySlug(slug: string) {
    return prisma.blogPost.findUnique({
      where: { slug },
      include: { blogCategory: true, category: true },
    });
  },

  async findById(id: string) {
    return prisma.blogPost.findUnique({
      where: { id },
      include: { blogCategory: true, category: true },
    });
  },

  async create(data: Prisma.BlogPostCreateInput) {
    return prisma.blogPost.create({ data, include: { blogCategory: true } });
  },

  async update(id: string, data: Prisma.BlogPostUpdateInput) {
    return prisma.blogPost.update({
      where: { id },
      data,
      include: { blogCategory: true },
    });
  },

  async delete(id: string) {
    return prisma.blogPost.delete({ where: { id } });
  },

  async count(where?: Prisma.BlogPostWhereInput) {
    return prisma.blogPost.count({ where });
  },

  // Blog categories
  async findAllCategories() {
    return prisma.blogCategory.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { posts: true } } },
    });
  },

  async createCategory(data: Prisma.BlogCategoryCreateInput) {
    return prisma.blogCategory.create({ data });
  },

  async updateCategory(id: string, data: Prisma.BlogCategoryUpdateInput) {
    return prisma.blogCategory.update({ where: { id }, data });
  },

  async deleteCategory(id: string) {
    return prisma.blogCategory.delete({ where: { id } });
  },
};

// ============================================================================
// Brand Repository
// ============================================================================

import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const brandRepository = {
  async findMany(params?: {
    where?: Prisma.BrandWhereInput;
    orderBy?: Prisma.BrandOrderByWithRelationInput;
  }) {
    return prisma.brand.findMany({
      where: params?.where,
      orderBy: params?.orderBy || { name: "asc" },
      include: { _count: { select: { products: true } } },
    });
  },

  async findBySlug(slug: string) {
    return prisma.brand.findUnique({
      where: { slug },
      include: { _count: { select: { products: true } } },
    });
  },

  async findById(id: string) {
    return prisma.brand.findUnique({ where: { id } });
  },

  async create(data: Prisma.BrandCreateInput) {
    return prisma.brand.create({ data });
  },

  async update(id: string, data: Prisma.BrandUpdateInput) {
    return prisma.brand.update({ where: { id }, data });
  },

  async delete(id: string) {
    return prisma.brand.delete({ where: { id } });
  },

  async findAllActive() {
    return prisma.brand.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    });
  },

  async count(where?: Prisma.BrandWhereInput) {
    return prisma.brand.count({ where });
  },

  async findOrCreate(name: string, slug: string) {
    return prisma.brand.upsert({
      where: { slug },
      create: { name, slug },
      update: {},
    });
  },
};

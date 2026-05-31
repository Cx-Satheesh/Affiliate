// ============================================================================
// Affiliate Repository
// ============================================================================

import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const affiliateRepository = {
  // ---- Sources ----
  async findAllSources(params?: { where?: Prisma.AffiliateSourceWhereInput }) {
    return prisma.affiliateSource.findMany({
      where: params?.where,
      orderBy: { name: "asc" },
      include: { _count: { select: { affiliateLinks: true } } },
    });
  },

  async findSourceById(id: string) {
    return prisma.affiliateSource.findUnique({
      where: { id },
      include: { _count: { select: { affiliateLinks: true } } },
    });
  },

  async findSourceBySlug(slug: string) {
    return prisma.affiliateSource.findUnique({ where: { slug } });
  },

  async createSource(data: Prisma.AffiliateSourceCreateInput) {
    return prisma.affiliateSource.create({ data });
  },

  async updateSource(id: string, data: Prisma.AffiliateSourceUpdateInput) {
    return prisma.affiliateSource.update({ where: { id }, data });
  },

  async deleteSource(id: string) {
    return prisma.affiliateSource.delete({ where: { id } });
  },

  async findActiveSources() {
    return prisma.affiliateSource.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true, logo: true },
    });
  },

  // ---- Links ----
  async findLinksByProduct(productId: string) {
    return prisma.affiliateLink.findMany({
      where: { productId },
      include: { source: true },
      orderBy: { currentPrice: "asc" },
    });
  },

  async createLink(data: Prisma.AffiliateLinkCreateInput) {
    return prisma.affiliateLink.create({
      data,
      include: { source: true },
    });
  },

  async updateLink(id: string, data: Prisma.AffiliateLinkUpdateInput) {
    return prisma.affiliateLink.update({
      where: { id },
      data,
      include: { source: true },
    });
  },

  async deleteLink(id: string) {
    return prisma.affiliateLink.delete({ where: { id } });
  },

  async upsertLink(
    productId: string,
    sourceId: string,
    data: Omit<Prisma.AffiliateLinkCreateInput, "product" | "source">
  ) {
    return prisma.affiliateLink.upsert({
      where: { productId_sourceId: { productId, sourceId } },
      create: {
        ...data,
        product: { connect: { id: productId } },
        source: { connect: { id: sourceId } },
      },
      update: data,
    });
  },
};

// ============================================================================
// Search API
// ============================================================================

import { NextRequest, NextResponse } from "next/server";
import { productRepository } from "@/repositories/product.repository";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim();

    if (!query || query.length < 2) {
      return NextResponse.json({ results: [] });
    }

    // Search products, categories, and blog posts in parallel
    const [products, categories, blogPosts] = await Promise.all([
      productRepository.search(query, 5),
      prisma.category.findMany({
        where: {
          isActive: true,
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { description: { contains: query, mode: "insensitive" } },
          ],
        },
        take: 3,
        select: { id: true, name: true, slug: true, image: true },
      }),
      prisma.blogPost.findMany({
        where: {
          status: "PUBLISHED",
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { excerpt: { contains: query, mode: "insensitive" } },
          ],
        },
        take: 3,
        select: { id: true, title: true, slug: true, coverImage: true },
      }),
    ]);

    const results = [
      ...products.map((p) => ({
        id: p.id,
        type: "product" as const,
        title: p.name,
        slug: p.slug,
        image: p.images[0]?.url,
        description: p.category.name,
        price: p.basePrice ? Number(p.basePrice) : undefined,
      })),
      ...categories.map((c) => ({
        id: c.id,
        type: "category" as const,
        title: c.name,
        slug: c.slug,
        image: c.image || undefined,
      })),
      ...blogPosts.map((b) => ({
        id: b.id,
        type: "blog" as const,
        title: b.title,
        slug: b.slug,
        image: b.coverImage || undefined,
      })),
    ];

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ results: [] });
  }
}

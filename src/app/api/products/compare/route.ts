import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const idsString = searchParams.get("ids") || "";
    const ids = idsString.split(",").filter(Boolean);

    if (ids.length === 0) {
      return NextResponse.json({ products: [] });
    }

    const products = await prisma.product.findMany({
      where: {
        id: { in: ids },
        status: "PUBLISHED",
      },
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

    // Sort to match requested ids array order
    const sortedProducts = ids
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean);

    return NextResponse.json({ products: sortedProducts });
  } catch (error) {
    console.error("Comparison products fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

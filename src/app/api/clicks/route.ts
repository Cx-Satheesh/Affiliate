// ============================================================================
// Click Tracking API
// ============================================================================

import { NextRequest, NextResponse } from "next/server";
import { clickRepository } from "@/repositories/click.repository";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, affiliateLinkId } = body;

    if (!productId) {
      return NextResponse.json({ error: "productId is required" }, { status: 400 });
    }

    // Extract request metadata
    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0] ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const userAgent = request.headers.get("user-agent") || "";
    const referer = request.headers.get("referer") || "";

    // Simple device detection
    const isMobile = /mobile|android|iphone|ipad/i.test(userAgent);
    const device = isMobile ? "mobile" : "desktop";

    await clickRepository.create({
      product: { connect: { id: productId } },
      ...(affiliateLinkId
        ? { affiliateLink: { connect: { id: affiliateLinkId } } }
        : {}),
      ipAddress,
      userAgent: userAgent.substring(0, 500),
      referer: referer.substring(0, 500),
      device,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Click tracking error:", error);
    return NextResponse.json({ error: "Failed to track click" }, { status: 500 });
  }
}

// Get click stats (admin only)
export async function GET() {
  try {
    const [total, today, byDay, topProducts, bySource] = await Promise.all([
      clickRepository.countTotal(),
      clickRepository.countToday(),
      clickRepository.clicksByDay(30),
      clickRepository.topProducts(10),
      clickRepository.clicksBySource(),
    ]);

    return NextResponse.json({
      total,
      today,
      byDay,
      topProducts,
      bySource,
    });
  } catch (error) {
    console.error("Click stats error:", error);
    return NextResponse.json({ error: "Failed to get stats" }, { status: 500 });
  }
}

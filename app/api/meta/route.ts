import { NextResponse } from "next/server";
import { getTaxonomySummary } from "@/lib/articles-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const summary = await getTaxonomySummary();
    return NextResponse.json(summary);
  } catch (error) {
    console.error("GET /api/meta failed:", error);
    return NextResponse.json({ error: "Failed to load metadata" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import {
  batchImportArticles,
  clearAllArticles,
  resetToSeedArticles,
} from "@/lib/articles-store";
import { batchPayloadSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = batchPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid batch payload",
          details: parsed.error.issues.map((issue) => issue.message),
        },
        { status: 400 }
      );
    }

    if (parsed.data.action === "reset-seed") {
      const articles = await resetToSeedArticles();
      return NextResponse.json({ action: "reset-seed", count: articles.length });
    }

    if (parsed.data.action === "clear") {
      await clearAllArticles();
      return NextResponse.json({ action: "clear", count: 0 });
    }

    const result = await batchImportArticles(parsed.data.articles);
    return NextResponse.json({
      action: "import",
      created: result.created,
      updated: result.updated,
    });
  } catch (error) {
    console.error("POST /api/articles/batch failed:", error);
    return NextResponse.json({ error: "Batch operation failed" }, { status: 500 });
  }
}

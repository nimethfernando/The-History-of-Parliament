import { NextRequest, NextResponse } from "next/server";
import { createArticle, queryArticles } from "@/lib/articles-store";
import { createArticleSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const featuredParam = sp.get("featured");
    const statusParam = sp.get("status");

    const result = await queryArticles({
      q: sp.get("q") ?? undefined,
      century: sp.get("century") ?? undefined,
      subject: sp.get("subject") ?? undefined,
      state: sp.get("state") ?? undefined,
      theme: sp.get("theme") ?? undefined,
      period: sp.get("period") ?? undefined,
      primeMinister: sp.get("primeMinister") ?? undefined,
      monarch: sp.get("monarch") ?? undefined,
      collection: sp.get("collection") ?? undefined,
      featured:
        featuredParam === "true"
          ? true
          : featuredParam === "false"
            ? false
            : undefined,
      status:
        statusParam === "draft" || statusParam === "all" || statusParam === "published"
          ? statusParam
          : "published",
      page: sp.get("page") ? Number(sp.get("page")) : 1,
      limit: sp.get("limit") ? Number(sp.get("limit")) : 24,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/articles failed:", error);
    return NextResponse.json({ error: "Failed to load articles" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createArticleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.issues.map((issue) => issue.message),
        },
        { status: 400 }
      );
    }

    const article = await createArticle(parsed.data);
    return NextResponse.json({ article }, { status: 201 });
  } catch (error) {
    console.error("POST /api/articles failed:", error);
    return NextResponse.json({ error: "Failed to create article" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import {
  deleteArticle,
  getAdjacentArticles,
  getArticleBySlug,
  updateArticle,
} from "@/lib/articles-store";
import { updateArticleSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const article = await getArticleBySlug(slug, { includeDrafts: true });
    if (!article) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }
    const adjacent = await getAdjacentArticles(slug);
    return NextResponse.json({ article, ...adjacent });
  } catch (error) {
    console.error("GET /api/articles/[slug] failed:", error);
    return NextResponse.json({ error: "Failed to fetch article" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const body = await request.json();
    const parsed = updateArticleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.issues.map((issue) => issue.message),
        },
        { status: 400 }
      );
    }

    const updated = await updateArticle(slug, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }
    return NextResponse.json({ article: updated });
  } catch (error) {
    console.error("PATCH /api/articles/[slug] failed:", error);
    return NextResponse.json({ error: "Failed to update article" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const removed = await deleteArticle(slug);
    if (!removed) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, slug });
  } catch (error) {
    console.error("DELETE /api/articles/[slug] failed:", error);
    return NextResponse.json({ error: "Failed to delete article" }, { status: 500 });
  }
}

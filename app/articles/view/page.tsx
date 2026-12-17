"use client";

import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { ArticleDetailClient } from "@/components/ArticleDetailClient";
import { SEED_ARTICLES } from "@/lib/seed-data";
import { getAdjacentFromList } from "@/lib/article-utils";

function DynamicArticleContent() {
  const searchParams = useSearchParams();
  const querySlug = searchParams.get("slug") || "";

  const slug = useMemo(() => {
    if (querySlug) return querySlug;
    if (typeof window !== "undefined") {
      const match = window.location.pathname.match(/^\/articles\/([^/]+)\/?$/);
      if (match && match[1] && match[1] !== "view") {
        return decodeURIComponent(match[1]);
      }
    }
    return "";
  }, [querySlug]);

  const seedMatch = SEED_ARTICLES.find((a) => a.slug === slug) ?? null;
  const { previous, next } = seedMatch
    ? getAdjacentFromList(SEED_ARTICLES, seedMatch.slug)
    : { previous: null, next: null };

  return (
    <ArticleDetailClient
      slug={slug}
      initialArticle={seedMatch}
      initialPrevious={previous}
      initialNext={next}
    />
  );
}

export default function DynamicArticleViewPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-[#4a515a]">
          Loading article...
        </div>
      }
    >
      <DynamicArticleContent />
    </Suspense>
  );
}

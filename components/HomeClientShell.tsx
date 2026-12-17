"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Article } from "@/lib/types";
import {
  computeTaxonomySummary,
  fetchLiveArticles,
  filterArticlesList,
} from "@/lib/article-utils";
import { HomeHero } from "./HomeHero";
import { ArticleFeedClient } from "./ArticleFeedClient";

interface HomeClientShellProps {
  initialArticles: Article[];
}

const EXPLORE_FACETS = [
  { key: "theme", label: "Theme", image: "/images/facet-theme.jpg" },
  { key: "period", label: "Period", image: "/images/facet-period.jpg" },
  { key: "primeMinister", label: "Prime Minister", image: "/images/facet-pm.jpg" },
  { key: "monarch", label: "Monarch", image: "/images/facet-monarch.jpg" },
  { key: "collection", label: "Collection", image: "/images/facet-collection.jpg" },
];

export function HomeClientShell({ initialArticles }: HomeClientShellProps) {
  const searchParams = useSearchParams();
  const [allArticles, setAllArticles] = useState<Article[]>(initialArticles);

  useEffect(() => {
    let active = true;
    fetchLiveArticles().then((live) => {
      if (active && live !== null) {
        setAllArticles(live);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const publishedArticles = filterArticlesList(allArticles, { status: "published" });
  const featuredArticles = publishedArticles.filter((a) => a.featured);
  const hasSampleSeed = publishedArticles.some((a) => a.isSampleSeed);
  const taxonomy = computeTaxonomySummary(allArticles);

  const filteredArticles = filterArticlesList(allArticles, {
    q: searchParams.get("q") ?? undefined,
    century: searchParams.get("century") ?? undefined,
    subject: searchParams.get("subject") ?? undefined,
    state: searchParams.get("state") ?? undefined,
    theme: searchParams.get("theme") ?? undefined,
    period: searchParams.get("period") ?? undefined,
    primeMinister: searchParams.get("primeMinister") ?? undefined,
    monarch: searchParams.get("monarch") ?? undefined,
    collection: searchParams.get("collection") ?? undefined,
    status: "published",
  });

  return (
    <div>
      <HomeHero featuredArticles={featuredArticles} fallbackArticles={publishedArticles} />

      {/* Clean Compact Explore Strip (History of Parliament 5-Facet Preview) */}
      <section className="bg-[#ffffff] border-b border-[rgba(28,32,38,0.14)]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 bg-[#3c4489] inline-block" />
              <h2 className="font-display text-2xl font-bold text-[#1c2026]">
                Explore the Archive
              </h2>
            </div>
            <Link
              href="/explore/"
              className="text-xs uppercase tracking-[0.14em] font-bold text-[#3c4489] hover:text-[#26523c]"
            >
              Open Full Explore Hub &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
            {EXPLORE_FACETS.map((facet) => (
              <Link
                key={facet.key}
                href={`/explore/?facet=${facet.key}#facet-directory`}
                className="group flex items-center gap-3 p-2.5 bg-[#f5f5eb] border border-[rgba(28,32,38,0.12)] hover:border-[#3c4489] transition-colors"
              >
                <img
                  src={facet.image}
                  alt={facet.label}
                  className="w-12 h-12 object-cover shrink-0 grayscale group-hover:grayscale-0 transition-all"
                />
                <span className="font-display text-lg font-bold text-[#1c2026] group-hover:text-[#3c4489]">
                  {facet.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ArticleFeedClient
        articles={filteredArticles}
        featuredRail={featuredArticles}
        taxonomy={taxonomy}
        hasSampleSeed={hasSampleSeed}
      />
    </div>
  );
}

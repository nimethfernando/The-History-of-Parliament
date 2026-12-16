import Link from "next/link";
import { Suspense } from "react";
import { HomeHero } from "@/components/HomeHero";
import { ArticleFeedClient } from "@/components/ArticleFeedClient";
import { getAllArticles, getTaxonomySummary, queryArticles } from "@/lib/articles-store";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{
    q?: string;
    century?: string;
    subject?: string;
    state?: string;
    theme?: string;
    period?: string;
    primeMinister?: string;
    monarch?: string;
    collection?: string;
  }>;
}

const EXPLORE_FACETS = [
  { key: "theme", label: "Theme", image: "/images/facet-theme.jpg" },
  { key: "period", label: "Period", image: "/images/facet-period.jpg" },
  { key: "primeMinister", label: "Prime Minister", image: "/images/facet-pm.jpg" },
  { key: "monarch", label: "Monarch", image: "/images/facet-monarch.jpg" },
  { key: "collection", label: "Collection", image: "/images/facet-collection.jpg" },
];

export default async function HomePage({ searchParams }: HomePageProps) {
  const sp = await searchParams;
  const [allPublished, filteredResult, taxonomy] = await Promise.all([
    getAllArticles({ includeDrafts: false }),
    queryArticles({
      q: sp.q,
      century: sp.century,
      subject: sp.subject,
      state: sp.state,
      theme: sp.theme,
      period: sp.period,
      primeMinister: sp.primeMinister,
      monarch: sp.monarch,
      collection: sp.collection,
      status: "published",
      limit: 50,
    }),
    getTaxonomySummary(),
  ]);

  const featuredArticles = allPublished.filter((a) => a.featured);
  const hasSampleSeed = allPublished.some((a) => a.isSampleSeed);

  return (
    <div>
      {/* Above-the-Fold Hero + Featured Stories */}
      <HomeHero featuredArticles={featuredArticles} fallbackArticles={allPublished} />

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
              href="/explore"
              className="text-xs uppercase tracking-[0.14em] font-bold text-[#3c4489] hover:text-[#26523c]"
            >
              Open Full Explore Hub &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
            {EXPLORE_FACETS.map((facet) => (
              <Link
                key={facet.key}
                href={`/explore?facet=${facet.key}#facet-directory`}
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

      {/* Descending Chronological Feed + Instant Filters */}
      <Suspense fallback={<div className="max-w-[1240px] mx-auto p-8">Loading feed...</div>}>
        <ArticleFeedClient
          articles={filteredResult.items}
          featuredRail={featuredArticles}
          taxonomy={taxonomy}
          hasSampleSeed={hasSampleSeed}
        />
      </Suspense>
    </div>
  );
}

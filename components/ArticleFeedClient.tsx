"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Filter, RotateCcw, Search } from "lucide-react";
import {
  Article,
  CENTURIES,
  FacetCount,
  PERIODS,
  TaxonomySummary,
} from "@/lib/types";
import { ArticleCard } from "./ArticleCard";
import { NewsletterCard } from "./NewsletterCard";
import { formatEditorialDate } from "@/lib/date-format";
import { getArticleHref } from "@/lib/article-utils";

interface ArticleFeedClientProps {
  articles: Article[];
  featuredRail: Article[];
  taxonomy: TaxonomySummary;
  hasSampleSeed: boolean;
}

export function ArticleFeedClient({
  articles,
  featuredRail,
  taxonomy,
  hasSampleSeed,
}: ArticleFeedClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCentury = searchParams.get("century") || "";
  const activeSubject = searchParams.get("subject") || "";
  const activeState = searchParams.get("state") || "";
  const activeTheme = searchParams.get("theme") || "";
  const activePeriod = searchParams.get("period") || "";
  const activePM = searchParams.get("primeMinister") || "";
  const activeMonarch = searchParams.get("monarch") || "";
  const activeCollection = searchParams.get("collection") || "";
  const activeQ = searchParams.get("q") || "";

  const [sidebarTab, setSidebarTab] = useState<"featured" | "recent">("featured");
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const activeFilters: { key: string; label: string; value: string }[] = [
    { key: "q", label: "Search", value: activeQ },
    { key: "century", label: "Century", value: activeCentury },
    { key: "subject", label: "Subject", value: activeSubject },
    { key: "state", label: "State", value: activeState },
    { key: "theme", label: "Theme", value: activeTheme },
    { key: "period", label: "Period", value: activePeriod },
    { key: "primeMinister", label: "Prime Minister", value: activePM },
    { key: "monarch", label: "Monarch", value: activeMonarch },
    { key: "collection", label: "Collection", value: activeCollection },
  ].filter((f) => Boolean(f.value));

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    const qs = params.toString();
    router.push(qs ? `/?${qs}#feed` : "/#feed", { scroll: false });
  }

  function clearAllFilters() {
    router.push("/#feed", { scroll: false });
  }

  const recentMini = articles.slice(0, 4);
  const sidebarItems =
    sidebarTab === "featured" && featuredRail.length > 0 ? featuredRail.slice(0, 4) : recentMini;

  const renderSelectOptions = (items: FacetCount[]) =>
    items
      .filter((i) => i.count > 0)
      .map((item) => (
        <option key={item.label} value={item.label}>
          {item.label} ({item.count})
        </option>
      ));

  return (
    <section
      id="feed"
      className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12"
    >
      {/* Editorial Demo Seed Notice (specifically acknowledging "We do NOT have a batch of articles yet") */}
      {hasSampleSeed && !bannerDismissed && (
        <div className="mb-8 px-5 py-3.5 bg-[#ffffff] border-l-4 border-[#3c4489] border-y border-r border-y-[rgba(28,32,38,0.12)] border-r-[rgba(28,32,38,0.12)] flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#4a515a]">
            <strong className="text-[#1c2026]">Starter Preview Archive:</strong>{" "}
            Displaying {taxonomy.totalPublished} sample editorial essays across eras and states
            while your article batch is prepared.
          </p>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link
              href="/admin"
              className="px-3 py-1.5 bg-[#3c4489] text-white hover:bg-[#2d346b] transition-colors"
            >
              Publish / Batch Import in CMS &rarr;
            </Link>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              className="text-[#6c727a] hover:text-[#1c2026] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Section Header & Instant Filter Bar */}
      <div className="mb-8 pb-6 border-b border-[rgba(28,32,38,0.14)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-[0.72rem] uppercase tracking-[0.16em] font-bold text-[#3c4489] mb-1">
              Chronological Stream &bull; Latest First
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1c2026]">
              Latest Articles &amp; Dispatches
            </h2>
          </div>
          <p className="text-sm text-[#6c727a]">
            Showing <strong className="text-[#1c2026]">{articles.length}</strong>{" "}
            {articles.length === 1 ? "article" : "articles"} in descending chronological order
          </p>
        </div>

        {/* Instant Multi-Facet Selector Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-[#ffffff] p-4 border border-[rgba(28,32,38,0.14)]">
          <div>
            <label
              htmlFor="filter-century"
              className="block text-[0.68rem] uppercase tracking-[0.12em] font-bold text-[#6c727a] mb-1"
            >
              Century
            </label>
            <select
              id="filter-century"
              value={activeCentury || "all"}
              onChange={(e) => updateFilter("century", e.target.value)}
              className="w-full h-9 px-2.5 text-sm bg-[#f5f5eb] border border-[rgba(28,32,38,0.18)] text-[#1c2026] focus:outline-none focus:border-[#3c4489]"
            >
              <option value="all">All Centuries</option>
              {CENTURIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-subject"
              className="block text-[0.68rem] uppercase tracking-[0.12em] font-bold text-[#6c727a] mb-1"
            >
              Subject Matter
            </label>
            <select
              id="filter-subject"
              value={activeSubject || "all"}
              onChange={(e) => updateFilter("subject", e.target.value)}
              className="w-full h-9 px-2.5 text-sm bg-[#f5f5eb] border border-[rgba(28,32,38,0.18)] text-[#1c2026] focus:outline-none focus:border-[#3c4489]"
            >
              <option value="all">All Subjects</option>
              {renderSelectOptions(taxonomy.subjects)}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-state"
              className="block text-[0.68rem] uppercase tracking-[0.12em] font-bold text-[#6c727a] mb-1"
            >
              By State / Region
            </label>
            <select
              id="filter-state"
              value={activeState || "all"}
              onChange={(e) => updateFilter("state", e.target.value)}
              className="w-full h-9 px-2.5 text-sm bg-[#f5f5eb] border border-[rgba(28,32,38,0.18)] text-[#1c2026] focus:outline-none focus:border-[#3c4489]"
            >
              <option value="all">All States &amp; Regions</option>
              {renderSelectOptions(taxonomy.states)}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-period"
              className="block text-[0.68rem] uppercase tracking-[0.12em] font-bold text-[#6c727a] mb-1"
            >
              Period
            </label>
            <select
              id="filter-period"
              value={activePeriod || "all"}
              onChange={(e) => updateFilter("period", e.target.value)}
              className="w-full h-9 px-2.5 text-sm bg-[#f5f5eb] border border-[rgba(28,32,38,0.18)] text-[#1c2026] focus:outline-none focus:border-[#3c4489]"
            >
              <option value="all">All Periods</option>
              {PERIODS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-theme"
              className="block text-[0.68rem] uppercase tracking-[0.12em] font-bold text-[#6c727a] mb-1"
            >
              Theme
            </label>
            <select
              id="filter-theme"
              value={activeTheme || "all"}
              onChange={(e) => updateFilter("theme", e.target.value)}
              className="w-full h-9 px-2.5 text-sm bg-[#f5f5eb] border border-[rgba(28,32,38,0.18)] text-[#1c2026] focus:outline-none focus:border-[#3c4489]"
            >
              <option value="all">All Themes</option>
              {renderSelectOptions(taxonomy.themes)}
            </select>
          </div>
        </div>

        {/* Active Filter Pills */}
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-3.5">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6c727a]">
              <Filter className="w-3.5 h-3.5" />
              Active:
            </span>
            {activeFilters.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => updateFilter(f.key, "all")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#3c4489] text-white text-xs font-medium cursor-pointer hover:bg-[#8a2940] transition-colors"
              >
                <span>
                  {f.label}: {f.value}
                </span>
                <span aria-hidden="true">&times;</span>
              </button>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#3c4489] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset all</span>
            </button>
          </div>
        )}
      </div>

      {/* ~70% / ~30% Editorial Stream + Sidebar (Appalachian History + Following Hadrian) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8">
          {articles.length === 0 ? (
            <div className="bg-[#ffffff] border border-[rgba(28,32,38,0.14)] p-10 text-center">
              <Search className="w-8 h-8 text-[#6c727a] mx-auto mb-3" />
              <h3 className="font-display text-2xl font-bold text-[#1c2026] mb-2">
                No matching articles found
              </h3>
              <p className="text-sm text-[#4a515a] max-w-md mx-auto mb-5">
                No published articles match your current combination of century, subject,
                state, or search criteria.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-4 py-2 bg-[#3c4489] text-white text-sm font-semibold cursor-pointer"
                >
                  Show All Published Articles
                </button>
                <Link
                  href="/admin"
                  className="px-4 py-2 border border-[rgba(28,32,38,0.25)] text-sm font-semibold hover:border-[#3c4489]"
                >
                  Add Article in CMS
                </Link>
              </div>
            </div>
          ) : (
            <div>
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </div>

        {/* Right Editorial Sidebar */}
        <aside className="lg:col-span-4 space-y-7">
          {/* Tabbed Featured / Recent Widget (Appalachian History nod) */}
          <div className="bg-[#ffffff] border border-[rgba(28,32,38,0.14)]">
            <div className="grid grid-cols-2 border-b border-[rgba(28,32,38,0.14)]">
              <button
                type="button"
                onClick={() => setSidebarTab("featured")}
                className={`py-2.5 text-xs uppercase tracking-[0.12em] font-bold transition-colors cursor-pointer ${
                  sidebarTab === "featured"
                    ? "bg-[#3c4489] text-white"
                    : "bg-[#303030] text-white/80 hover:text-white"
                }`}
              >
                Hall of Fame
              </button>
              <button
                type="button"
                onClick={() => setSidebarTab("recent")}
                className={`py-2.5 text-xs uppercase tracking-[0.12em] font-bold transition-colors cursor-pointer ${
                  sidebarTab === "recent"
                    ? "bg-[#3c4489] text-white"
                    : "bg-[#303030] text-white/80 hover:text-white"
                }`}
              >
                Recent
              </button>
            </div>

            <div className="p-5 space-y-4">
              {sidebarItems.map((item) => (
                <Link
                  key={item.id}
                  href={getArticleHref(item.slug)}
                  className="group flex items-start gap-3.5 pb-3.5 border-b border-[rgba(28,32,38,0.1)] last:border-b-0 last:pb-0"
                >
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="w-20 h-14 object-cover shrink-0 bg-[#eae8dc]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#26523c] group-hover:text-[#3c4489] leading-snug line-clamp-2">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#6c727a] mt-1">
                      {formatEditorialDate(item.publishedAt)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <NewsletterCard compact />

          {/* State Quick Index */}
          <div className="bg-[#ffffff] border border-[rgba(28,32,38,0.14)] p-5">
            <h3 className="text-xs uppercase tracking-[0.14em] font-bold text-[#1c2026] mb-3 pb-2 border-b border-[rgba(28,32,38,0.12)]">
              Browse By State &amp; Region
            </h3>
            <div className="flex flex-wrap gap-2">
              {taxonomy.states
                .filter((s) => s.count > 0)
                .map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => updateFilter("state", s.label)}
                    className={`px-2.5 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                      activeState.toLowerCase() === s.label.toLowerCase()
                        ? "bg-[#303030] text-white border-[#303030]"
                        : "bg-[#f5f5eb] text-[#1c2026] border-[rgba(28,32,38,0.18)] hover:border-[#3c4489]"
                    }`}
                  >
                    {s.label} ({s.count})
                  </button>
                ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

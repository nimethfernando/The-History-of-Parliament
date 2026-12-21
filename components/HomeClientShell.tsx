"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin, RotateCcw } from "lucide-react";
import { Article, FacetCount, US_STATES } from "@/lib/types";
import { formatEditorialDate } from "@/lib/date-format";
import {
  computeTaxonomySummary,
  fetchLiveArticles,
  filterArticlesList,
  getArticleHref,
} from "@/lib/article-utils";

export type ArchiveFacetKey = "theme" | "period" | "people" | "places" | "things";

interface ArchiveFacetDef {
  key: ArchiveFacetKey;
  title: string;
  image: string;
}

const ARCHIVE_FACETS: ArchiveFacetDef[] = [
  { key: "theme", title: "Theme", image: "/images/facet-theme.jpg" },
  { key: "period", title: "Period", image: "/images/facet-period.jpg" },
  { key: "people", title: "People", image: "/images/facet-people.jpg" },
  { key: "places", title: "Places", image: "/images/facet-places.jpg" },
  { key: "things", title: "Things", image: "/images/facet-things.jpg" },
];

interface HomeClientShellProps {
  initialArticles: Article[];
}

export function HomeClientShell({ initialArticles }: HomeClientShellProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [allArticles, setAllArticles] = useState<Article[]>(initialArticles);
  const [slideIndex, setSlideIndex] = useState(0);
  const [showAllFeed, setShowAllFeed] = useState(false);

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
  const taxonomy = computeTaxonomySummary(allArticles);

  const paramFacet = searchParams.get("facet") as ArchiveFacetKey | null;
  const activeFacet: ArchiveFacetKey | null =
    paramFacet && ARCHIVE_FACETS.some((f) => f.key === paramFacet) ? paramFacet : null;
  const activeTerm = searchParams.get("term") || "";
  const activeQuery = searchParams.get("q") || "";

  const latestPool = publishedArticles.slice(0, 6);
  const maxStart = Math.max(0, latestPool.length - 3);
  const safeSlide = Math.min(slideIndex, maxStart);
  const visibleSlides = latestPool.slice(safeSlide, safeSlide + 3);
  const dotCount = maxStart + 1;

  function getFacetTerms(key: ArchiveFacetKey): FacetCount[] {
    switch (key) {
      case "theme":
        return taxonomy.themes;
      case "period":
        return taxonomy.periods;
      case "people":
        return taxonomy.people;
      case "places":
        return taxonomy.places;
      case "things":
        return taxonomy.things;
    }
  }

  function selectFacet(facet: ArchiveFacetKey, term = "") {
    setShowAllFeed(true);
    const params = new URLSearchParams();
    params.set("facet", facet);
    if (term) params.set("term", term);
    if (activeQuery) params.set("q", activeQuery);
    router.push(`/?${params.toString()}#archive-results`, { scroll: false });
    const el = document.getElementById("archive-results");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  function handleReadAllClick() {
    setShowAllFeed(true);
    const el = document.getElementById("archive-results");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  function resetArchiveFilters() {
    setShowAllFeed(true);
    router.push("/#archive-results", { scroll: false });
  }

  const resultsVisible = showAllFeed || Boolean(activeFacet || activeTerm || activeQuery);

  const filteredResults = filterArticlesList(allArticles, {
    status: "published",
    q: activeQuery || undefined,
    theme: activeFacet === "theme" && activeTerm ? activeTerm : undefined,
    period: activeFacet === "period" && activeTerm ? activeTerm : undefined,
    people: activeFacet === "people" && activeTerm ? activeTerm : undefined,
    places: activeFacet === "places" && activeTerm ? activeTerm : undefined,
    things: activeFacet === "things" && activeTerm ? activeTerm : undefined,
  });

  const topRow = ARCHIVE_FACETS.slice(0, 3);
  const bottomRow = ARCHIVE_FACETS.slice(3, 5);

  return (
    <div className="max-w-[1152px] mx-auto px-0 sm:px-4">
      {/* Top Banner — Replacing "ARTICLES" with "CENTURY FELLOWSHIP SOCIETY" in white on dark brown */}
      <section className="bg-[#3b2416] text-[#ffffff]">
        <div className="px-6 sm:px-[54px] py-10 sm:py-[54px]">
          <h1 className="font-display text-[1.85rem] sm:text-[2.45rem] font-medium leading-[1.15] tracking-wide uppercase">
            CENTURY FELLOWSHIP SOCIETY
          </h1>
        </div>
      </section>

      {/* Repeating Heraldic Dark-Brown Arrow Trim */}
      <div className="cfs-brown-arrows" aria-hidden="true" />

      {/* Main White Content Sheet */}
      <div className="bg-[#ffffff] px-6 sm:px-8 pt-6 pb-8">
        <p className="text-[16.73px] leading-[1.45] text-[#000000] max-w-4xl">
          Read our latest posts or explore our collection of online articles by Theme,
          Period, People, Places and Things.
        </p>

        {/* Latest Posts Band (#b5edf5 matching reference) */}
        <section
          id="latest-posts"
          className="mt-6 bg-[#b5edf5] px-5 sm:px-8 py-8"
        >
          <h2 className="font-display text-[30.5px] font-semibold leading-[1.15] text-[#000000] mb-6">
            Latest Posts
          </h2>

          {latestPool.length === 0 ? (
            <div className="py-10 text-center text-[#000000]">
              <p className="text-base mb-4">
                No placeholder or published posts yet. Add your first entries in the
                Editorial Studio.
              </p>
              <Link
                href="/admin/"
                className="inline-block px-5 py-2.5 border-2 border-[#000000] rounded-[5px] font-semibold hover:bg-[#3b2416] hover:border-[#3b2416] hover:text-white transition-colors"
              >
                Open Editorial Studio
              </Link>
            </div>
          ) : (
            <div className="relative">
              {/* Carousel Controls */}
              {maxStart > 0 && (
                <button
                  type="button"
                  onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
                  disabled={safeSlide === 0}
                  aria-label="Previous posts"
                  className="hidden lg:flex absolute -left-6 top-[105px] w-8 h-8 items-center justify-center text-[#3b2416] disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft className="w-7 h-7" />
                </button>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleSlides.map((post) => (
                  <article key={post.id} className="group flex flex-col">
                    <Link
                      href={getArticleHref(post.slug)}
                      className="block relative overflow-hidden aspect-[326/227] bg-[#e2ecee]"
                    >
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <span className="absolute inset-0 bg-[#3b2416]/0 group-hover:bg-[#3b2416]/25 transition-colors" />
                    </Link>

                    <div className="pt-5">
                      <h3 className="font-display text-[20.25px] font-semibold leading-[1.3] text-[#000000] group-hover:text-[#3b2416] transition-colors">
                        <Link href={getArticleHref(post.slug)}>{post.title}</Link>
                      </h3>
                      <p className="mt-3 text-[15px] font-light leading-[1.4] text-[#000000] line-clamp-4">
                        {post.excerpt}
                      </p>
                    </div>
                  </article>
                ))}
              </div>

              {maxStart > 0 && (
                <button
                  type="button"
                  onClick={() => setSlideIndex((i) => Math.min(maxStart, i + 1))}
                  disabled={safeSlide >= maxStart}
                  aria-label="Next posts"
                  className="hidden lg:flex absolute -right-6 top-[105px] w-8 h-8 items-center justify-center text-[#3b2416] disabled:opacity-30 cursor-pointer"
                >
                  <ChevronRight className="w-7 h-7" />
                </button>
              )}

              {/* Carousel Dots */}
              {dotCount > 1 && (
                <div className="flex items-center justify-center gap-2.5 mt-6">
                  {Array.from({ length: dotCount }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSlideIndex(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`w-2.5 h-2.5 rounded-full transition-transform cursor-pointer ${
                        safeSlide === idx
                          ? "bg-[#3b2416] scale-125"
                          : "bg-[#cccccc] hover:bg-[#3b2416]/60"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={handleReadAllClick}
              className="px-6 py-3 bg-[#b5edf5] text-[#000000] border-[3px] border-[#000000] rounded-[5px] text-[18px] font-semibold hover:bg-[#3b2416] hover:border-[#3b2416] hover:text-white transition-colors cursor-pointer"
            >
              Read our latest articles
            </button>
          </div>
        </section>

        {/* Browse our Archive — Exact 3-over-2 Grid (Theme, Period, People / Places, Things) */}
        <section id="archive-browse" className="pt-10 pb-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
            <div>
              <h2 className="font-display text-[30.5px] font-medium leading-[1.15] text-[#000000] mb-3">
                Browse our Archive
              </h2>
              <p className="text-[16.73px] leading-[1.45] text-[#000000]">
                Explore our collection of online articles here, arranged by Theme,
                Period, People, Places or Things:
              </p>
            </div>

            {/* 50 U.S. States Geography Dropdown under Archive */}
            <div className="w-full md:w-72 shrink-0">
              <label
                htmlFor="archive-us-states-select"
                className="flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] font-bold text-[#3b2416] mb-1.5"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Geography — U.S. States (50)</span>
              </label>
              <select
                id="archive-us-states-select"
                data-testid="archive-us-states-select"
                value={
                  activeFacet === "places" && US_STATES.includes(activeTerm)
                    ? activeTerm
                    : ""
                }
                onChange={(e) => {
                  const chosen = e.target.value;
                  if (!chosen) {
                    resetArchiveFilters();
                  } else {
                    selectFacet("places", chosen);
                  }
                }}
                className="w-full h-11 px-3.5 bg-[#3b2416] text-white text-sm font-semibold rounded-[4px] border border-[#3b2416] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#3b2416]/40"
              >
                <option value="">All 50 U.S. States...</option>
                {US_STATES.map((stateName) => {
                  const count =
                    taxonomy.places.find(
                      (p) => p.label.toLowerCase() === stateName.toLowerCase()
                    )?.count ?? 0;
                  return (
                    <option key={stateName} value={stateName}>
                      {stateName} ({count})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* Row 1: Theme, Period, People */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-7 max-w-[1056px] mx-auto">
            {topRow.map((facet) => {
              const isSelected = activeFacet === facet.key;
              return (
                <button
                  key={facet.key}
                  type="button"
                  onClick={() => selectFacet(facet.key)}
                  className="group text-center cursor-pointer focus:outline-none"
                >
                  <div
                    className={`aspect-square overflow-hidden bg-[#f5f5eb] border-2 transition-all ${
                      isSelected
                        ? "border-[#3b2416]"
                        : "border-transparent group-hover:border-[#3b2416]/50"
                    }`}
                  >
                    <img
                      src={facet.image}
                      alt={facet.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <span
                    className={`mt-4 block font-display text-[30.5px] font-semibold leading-[1.15] transition-colors ${
                      isSelected
                        ? "text-[#3b2416]"
                        : "text-[#000000] group-hover:text-[#3b2416]"
                    }`}
                  >
                    {facet.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Row 2: Places, Things (centered 2-column row matching reference) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-7 max-w-[696px] mx-auto mt-8">
            {bottomRow.map((facet) => {
              const isSelected = activeFacet === facet.key;
              return (
                <button
                  key={facet.key}
                  type="button"
                  onClick={() => selectFacet(facet.key)}
                  className="group text-center cursor-pointer focus:outline-none"
                >
                  <div
                    className={`aspect-square overflow-hidden bg-[#f5f5eb] border-2 transition-all ${
                      isSelected
                        ? "border-[#3b2416]"
                        : "border-transparent group-hover:border-[#3b2416]/50"
                    }`}
                  >
                    <img
                      src={facet.image}
                      alt={facet.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <span
                    className={`mt-4 block font-display text-[30.5px] font-semibold leading-[1.15] transition-colors ${
                      isSelected
                        ? "text-[#3b2416]"
                        : "text-[#000000] group-hover:text-[#3b2416]"
                    }`}
                  >
                    {facet.title}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Interactive Archive Explorer & Chronological Results */}
        {resultsVisible && (
          <section
            id="archive-results"
            className="mt-10 pt-8 border-t border-[rgba(0,0,0,0.14)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="font-display text-[28px] font-semibold text-[#000000]">
                  {activeFacet
                    ? `${ARCHIVE_FACETS.find((f) => f.key === activeFacet)?.title}${
                        activeTerm ? `: ${activeTerm}` : " Directory"
                      }`
                    : activeQuery
                      ? `Search Results for "${activeQuery}"`
                      : "All Published Articles"}
                </h2>
                <p className="text-sm text-[#404040]">
                  {filteredResults.length}{" "}
                  {filteredResults.length === 1 ? "article" : "articles"} sorted newest
                  first
                </p>
              </div>

              {(activeFacet || activeTerm || activeQuery) && (
                <button
                  type="button"
                  onClick={resetArchiveFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#000000] text-xs font-semibold hover:bg-[#3b2416] hover:text-white hover:border-[#3b2416] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Show All Articles</span>
                </button>
              )}
            </div>

            {/* Category Tag Pills */}
            {activeFacet && (
              <div className="flex flex-wrap gap-2 mb-6 pb-5 border-b border-[rgba(0,0,0,0.1)]">
                <button
                  type="button"
                  onClick={() => selectFacet(activeFacet, "")}
                  className={`px-3 py-1.5 text-sm font-semibold border cursor-pointer ${
                    !activeTerm
                      ? "bg-[#3b2416] text-white border-[#3b2416]"
                      : "bg-[#f5f5eb] text-[#000000] border-[rgba(0,0,0,0.18)]"
                  }`}
                >
                  All ({publishedArticles.length})
                </button>
                {getFacetTerms(activeFacet).map((term) => {
                  const selected = activeTerm.toLowerCase() === term.label.toLowerCase();
                  return (
                    <button
                      key={term.label}
                      type="button"
                      onClick={() => selectFacet(activeFacet, term.label)}
                      className={`px-3 py-1.5 text-sm font-semibold border cursor-pointer ${
                        selected
                          ? "bg-[#3b2416] text-white border-[#3b2416]"
                          : "bg-[#f5f5eb] text-[#000000] border-[rgba(0,0,0,0.18)] hover:border-[#3b2416]"
                      }`}
                    >
                      {term.label} ({term.count})
                    </button>
                  );
                })}
              </div>
            )}

            {filteredResults.length === 0 ? (
              <p className="text-sm text-[#404040] py-6">
                No published articles match this selection.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {filteredResults.map((art) => (
                  <article
                    key={art.id}
                    className="group border border-[rgba(0,0,0,0.12)] bg-[#f5f5eb]/60 flex flex-col"
                  >
                    <Link
                      href={getArticleHref(art.slug)}
                      className="block aspect-[326/227] overflow-hidden bg-[#eae8dc]"
                    >
                      <img
                        src={art.coverImage}
                        alt={art.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-display text-xl font-semibold leading-snug text-[#000000] group-hover:text-[#3b2416] mb-2">
                          <Link href={getArticleHref(art.slug)}>{art.title}</Link>
                        </h3>
                        <p className="text-xs text-[#404040] leading-relaxed line-clamp-3 mb-3">
                          {art.excerpt}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-[rgba(0,0,0,0.08)] flex flex-wrap gap-1.5 text-[0.68rem] font-semibold">
                        <span className="px-2 py-0.5 bg-[#ffffff] border border-[rgba(0,0,0,0.12)]">
                          {art.theme}
                        </span>
                        <span className="px-2 py-0.5 bg-[#ffffff] border border-[rgba(0,0,0,0.12)]">
                          {art.period}
                        </span>
                        <span className="px-2 py-0.5 bg-[#ffffff] border border-[rgba(0,0,0,0.12)]">
                          {art.people}
                        </span>
                        <span className="px-2 py-0.5 bg-[#ffffff] border border-[rgba(0,0,0,0.12)]">
                          {art.places}
                        </span>
                        <span className="px-2 py-0.5 bg-[#ffffff] border border-[rgba(0,0,0,0.12)]">
                          {art.things}
                        </span>
                      </div>

                      <p className="text-[0.72rem] text-[#6c727a] mt-2">
                        {formatEditorialDate(art.publishedAt)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

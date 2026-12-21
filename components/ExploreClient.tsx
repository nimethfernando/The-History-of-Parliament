"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Article, FacetCount, US_STATES } from "@/lib/types";
import { formatEditorialDate } from "@/lib/date-format";
import {
  computeTaxonomySummary,
  fetchLiveArticles,
  filterArticlesList,
  getArticleHref,
} from "@/lib/article-utils";

export type ExploreFacetKey =
  | "theme"
  | "period"
  | "people"
  | "places"
  | "things";

interface ExploreFacetDef {
  key: ExploreFacetKey;
  title: string;
  image: string;
  description: string;
}

const PRIMARY_FACETS: ExploreFacetDef[] = [
  {
    key: "theme",
    title: "Theme",
    image: "/images/facet-theme.jpg",
    description: "Civic life, cultural expression, print culture, dissent, and local heritage.",
  },
  {
    key: "period",
    title: "Period",
    image: "/images/facet-period.jpg",
    description: "Organized across 100-year historical periods from Pre-1700 through the 2000s.",
  },
  {
    key: "people",
    title: "People",
    image: "/images/facet-people.jpg",
    description: "Communities, printers, magistrates, reformers, and historical groups.",
  },
  {
    key: "places",
    title: "Places",
    image: "/images/facet-places.jpg",
    description: "Regions, towns, valleys, and countries featured across the archive.",
  },
  {
    key: "things",
    title: "Things",
    image: "/images/facet-things.jpg",
    description: "Charters, broadsheets, tools, buildings, and material artifacts.",
  },
];

interface ExploreClientProps {
  initialArticles: Article[];
}

export function ExploreClient({ initialArticles }: ExploreClientProps) {
  const router = useRouter();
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

  const articles = filterArticlesList(allArticles, { status: "published" });
  const taxonomy = computeTaxonomySummary(allArticles);

  const paramFacet = searchParams.get("facet") as ExploreFacetKey | null;
  const activeFacet: ExploreFacetKey =
    paramFacet && PRIMARY_FACETS.some((f) => f.key === paramFacet)
      ? paramFacet
      : "theme";

  const selectedTerm = searchParams.get("term") || "";

  function selectFacet(key: ExploreFacetKey, term = "") {
    const params = new URLSearchParams();
    params.set("facet", key);
    if (term) params.set("term", term);
    router.push(`/explore/?${params.toString()}#facet-directory`, { scroll: false });
  }

  function getTermsForFacet(key: ExploreFacetKey): FacetCount[] {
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

  const facetTerms = getTermsForFacet(activeFacet);
  const activeFacetMeta = PRIMARY_FACETS.find((f) => f.key === activeFacet)!;

  const matchingArticles = articles.filter((a) => {
    if (!selectedTerm) return true;
    const val = a[activeFacet];
    return typeof val === "string" && val.toLowerCase() === selectedTerm.toLowerCase();
  });

  const topRow = PRIMARY_FACETS.slice(0, 3);
  const bottomRow = PRIMARY_FACETS.slice(3, 5);

  return (
    <div className="max-w-[1152px] mx-auto px-0 sm:px-4">
      <section className="bg-[#3b2416] text-[#ffffff]">
        <div className="px-6 sm:px-[54px] py-10 sm:py-[54px]">
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-wide uppercase">
            CENTURY FELLOWSHIP SOCIETY
          </h1>
        </div>
      </section>
      <div className="cfs-brown-arrows" aria-hidden="true" />

      <section className="bg-[#ffffff] px-6 sm:px-8 pt-6 pb-14">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <p className="text-[16.73px] leading-[1.45] text-[#000000] max-w-2xl">
            Explore our collection of online articles arranged by{" "}
            <strong>Theme, Period, People, Places, and Things</strong>.
          </p>

          <div className="w-full md:w-72 shrink-0">
            <label
              htmlFor="explore-us-states-select"
              className="block text-xs uppercase tracking-[0.12em] font-bold text-[#3b2416] mb-1"
            >
              Geography — U.S. States (50)
            </label>
            <select
              id="explore-us-states-select"
              value={
                activeFacet === "places" && US_STATES.includes(selectedTerm)
                  ? selectedTerm
                  : ""
              }
              onChange={(e) => selectFacet("places", e.target.value)}
              className="w-full h-10 px-3 bg-[#3b2416] text-white text-sm font-semibold rounded-[4px] cursor-pointer"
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

        {/* Top Row: Theme, Period, People */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-7 max-w-[1056px] mx-auto mb-8">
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
                      ? "border-[#3b2416] shadow-md"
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
                  className={`mt-4 block font-display text-[30.5px] font-semibold transition-colors ${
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

        {/* Bottom Row: Places, Things */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-7 max-w-[696px] mx-auto">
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
                      ? "border-[#3b2416] shadow-md"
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
                  className={`mt-4 block font-display text-[30.5px] font-semibold transition-colors ${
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

        {/* Active Facet Directory */}
        <div
          id="facet-directory"
          className="mt-12 bg-[#f5f5eb]/65 border border-[rgba(0,0,0,0.14)] p-6 sm:p-8"
        >
          <div className="pb-4 border-b border-[rgba(0,0,0,0.12)] mb-6">
            <h2 className="font-display text-3xl font-bold text-[#000000]">
              Browse by {activeFacetMeta.title}
            </h2>
            <p className="text-sm text-[#404040] mt-1">{activeFacetMeta.description}</p>
          </div>

          <div className="flex flex-wrap gap-2.5 mb-7">
            <button
              type="button"
              onClick={() => selectFacet(activeFacet, "")}
              className={`px-3.5 py-2 text-sm font-semibold border cursor-pointer ${
                !selectedTerm
                  ? "bg-[#3b2416] text-white border-[#3b2416]"
                  : "bg-[#ffffff] text-[#000000] border-[rgba(0,0,0,0.16)] hover:border-[#3b2416]"
              }`}
            >
              All ({articles.length})
            </button>

            {facetTerms.map((term) => {
              const active = selectedTerm.toLowerCase() === term.label.toLowerCase();
              return (
                <button
                  key={term.label}
                  type="button"
                  onClick={() => selectFacet(activeFacet, term.label)}
                  className={`px-3.5 py-2 text-sm font-semibold border cursor-pointer ${
                    active
                      ? "bg-[#3b2416] text-white border-[#3b2416]"
                      : "bg-[#ffffff] text-[#000000] border-[rgba(0,0,0,0.16)] hover:border-[#3b2416]"
                  }`}
                >
                  {term.label} ({term.count})
                </button>
              );
            })}
          </div>

          {matchingArticles.length === 0 ? (
            <p className="text-sm text-[#404040] py-4">
              No published articles tagged with <strong>{selectedTerm}</strong> yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {matchingArticles.map((art) => (
                <Link
                  key={art.id}
                  href={getArticleHref(art.slug)}
                  className="group border border-[rgba(0,0,0,0.12)] bg-[#ffffff] hover:border-[#3b2416] transition-colors flex flex-col"
                >
                  <div className="aspect-[326/227] overflow-hidden bg-[#eae8dc]">
                    <img
                      src={art.coverImage}
                      alt={art.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[0.68rem] uppercase tracking-[0.1em] font-bold text-[#3b2416] mb-1">
                        {art[activeFacet]} &bull; {art.period}
                      </p>
                      <h3 className="font-display text-xl font-bold text-[#000000] group-hover:text-[#3b2416] leading-snug mb-2">
                        {art.title}
                      </h3>
                      <p className="text-xs text-[#404040] line-clamp-2">{art.excerpt}</p>
                    </div>
                    <p className="text-[0.72rem] text-[#6c727a] mt-3 pt-2 border-t border-[rgba(0,0,0,0.08)]">
                      {formatEditorialDate(art.publishedAt)} &bull; {art.places}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

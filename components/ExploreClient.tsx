"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Plus, Minus } from "lucide-react";
import { Article, FacetCount } from "@/lib/types";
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
  | "primeMinister"
  | "monarch"
  | "collection";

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
    description: "Elections, print culture, dissent, civic architecture, and rural trade.",
  },
  {
    key: "period",
    title: "Period",
    image: "/images/facet-period.jpg",
    description: "From Medieval and Tudor charters to Georgian, Victorian, and Modern eras.",
  },
  {
    key: "primeMinister",
    title: "Prime Minister",
    image: "/images/facet-pm.jpg",
    description: "Premierships and parliamentary ministries across Westminster history.",
  },
  {
    key: "monarch",
    title: "Monarch",
    image: "/images/facet-monarch.jpg",
    description: "Reigns, royal prerogatives, and non-monarchical republican interludes.",
  },
  {
    key: "collection",
    title: "Collection",
    image: "/images/facet-collection.jpg",
    description: "Curated thematic series including Understanding Parliament and Oral History.",
  },
];

const UNDERSTANDING_ITEMS = [
  {
    question: "How is this archive organized across British & regional history?",
    answer:
      "Every article carries two complementary axes: the five History of Parliament editorial facets (Theme, Period, Prime Minister, Monarch, Collection) alongside Century timelines and State/Region tags so transatlantic and local history stay seamlessly connected.",
  },
  {
    question: "What distinguishes Period from Century navigation?",
    answer:
      "Century navigation (Pre-1700, 1700s, 1800s, 1900s) gives a quick chronological ribbon across the top bar, while Period groups essays by historical regime and cultural era such as Tudor, Stuart, Interregnum, Georgian, Victorian, and Modern.",
  },
  {
    question: "How does the 'By State' filter work alongside Parliamentary Collections?",
    answer:
      "Inspired by regional public-history archives, each essay can be tagged to an American state (such as Virginia, Massachusetts, Pennsylvania, West Virginia, or Kentucky) or the United Kingdom—allowing state-by-state discovery right from the navigation bar.",
  },
  {
    question: "How are Featured Stories chosen above the fold?",
    answer:
      "Editors can mark any published article as Featured and assign its display rank in the Admin CMS. Featured essays appear in the main above-the-fold Hero and Feature Stories rail while still remaining in the descending chronological stream.",
  },
  {
    question: "What belongs in the Understanding Parliament & Explainers series?",
    answer:
      "Short, jargon-free primers explaining procedural traditions—from parliamentary reporting and viva-voce poll books to town meeting charters and petitioning customs.",
  },
  {
    question: "We don't have our full article batch yet—how do we upload later?",
    answer:
      "The built-in Admin CMS lets you draft individual essays in seconds, clear or edit the starter sample archive, or paste a structured JSON batch to populate dozens of tagged articles at once.",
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
  const [openAccordion, setOpenAccordion] = useState<number | null>(0);

  function selectFacet(key: ExploreFacetKey, term = "") {
    const params = new URLSearchParams();
    params.set("facet", key);
    if (term) params.set("term", term);
    router.push(`/explore?${params.toString()}#facet-directory`, { scroll: false });
  }

  function getTermsForFacet(key: ExploreFacetKey): FacetCount[] {
    switch (key) {
      case "theme":
        return taxonomy.themes;
      case "period":
        return taxonomy.periods;
      case "primeMinister":
        return taxonomy.primeMinisters;
      case "monarch":
        return taxonomy.monarchs;
      case "collection":
        return taxonomy.collections;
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
    <div>
      {/* Signature Royal Blue Banner + Portcullis Chevron Trim (History of Parliament /explore/) */}
      <section className="bg-[#3c4489] text-[#b5edf5]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
            Explore
          </h1>
        </div>
      </section>
      <div className="hop-blue-arrows" aria-hidden="true" />

      {/* Editorial Intro + 3-over-2 Square Visual Facet Grid */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14">
        <div className="max-w-3xl space-y-3 text-[#4a515a] text-[1.03rem] leading-relaxed mb-10">
          <p>
            This archive provides a clean, authoritative home for public-history research
            spanning parliamentary institutions, constitutional debate, and regional
            heritage.
          </p>
          <p>
            Explore our collection of online articles here, arranged by{" "}
            <strong className="text-[#1c2026]">
              Theme, Period, Prime Minister, Monarch, or Collection
            </strong>
            .
          </p>
        </div>

        <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1c2026] mb-2">
          Browse our Archive
        </h2>
        <p className="text-sm text-[#4a515a] mb-8">
          Select one of the five primary archive lenses below to inspect its directory
          and matching articles.
        </p>

        {/* Top Row: 3 Centered Square Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-[980px] mx-auto mb-8">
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
                  className={`aspect-square overflow-hidden bg-[#eae8dc] border-2 transition-all ${
                    isSelected
                      ? "border-[#3c4489] shadow-lg ring-2 ring-[#3c4489]/30"
                      : "border-transparent group-hover:border-[#3c4489]/60"
                  }`}
                >
                  <img
                    src={facet.image}
                    alt={facet.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <span
                  className={`mt-3 block font-display text-[1.85rem] font-bold transition-colors ${
                    isSelected
                      ? "text-[#3c4489]"
                      : "text-[#1c2026] group-hover:text-[#3c4489]"
                  }`}
                >
                  {facet.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom Row: 2 Centered Square Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-[640px] mx-auto">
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
                  className={`aspect-square overflow-hidden bg-[#eae8dc] border-2 transition-all ${
                    isSelected
                      ? "border-[#3c4489] shadow-lg ring-2 ring-[#3c4489]/30"
                      : "border-transparent group-hover:border-[#3c4489]/60"
                  }`}
                >
                  <img
                    src={facet.image}
                    alt={facet.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <span
                  className={`mt-3 block font-display text-[1.85rem] font-bold transition-colors ${
                    isSelected
                      ? "text-[#3c4489]"
                      : "text-[#1c2026] group-hover:text-[#3c4489]"
                  }`}
                >
                  {facet.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Facet Directory + Live Filtered Results */}
        <div
          id="facet-directory"
          className="mt-12 bg-[#ffffff] border border-[rgba(28,32,38,0.16)] p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[rgba(28,32,38,0.12)] mb-6">
            <div>
              <p className="text-[0.7rem] uppercase tracking-[0.14em] font-bold text-[#3c4489] mb-1">
                Active Facet Directory
              </p>
              <h3 className="font-display text-3xl font-bold text-[#1c2026]">
                Browse by {activeFacetMeta.title}
              </h3>
              <p className="text-sm text-[#4a515a] mt-1">{activeFacetMeta.description}</p>
            </div>
            {selectedTerm && (
              <Link
                href={`/?${activeFacet}=${encodeURIComponent(selectedTerm)}#feed`}
                className="px-4 py-2 border-2 border-[#3c4489] text-[#3c4489] hover:bg-[#3c4489] hover:text-white text-xs uppercase tracking-wider font-bold transition-colors self-start"
              >
                Open in Main Stream &rarr;
              </Link>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5 mb-7">
            <button
              type="button"
              onClick={() => selectFacet(activeFacet, "")}
              className={`px-3.5 py-2 text-sm font-semibold border transition-colors cursor-pointer ${
                !selectedTerm
                  ? "bg-[#3c4489] text-white border-[#3c4489]"
                  : "bg-[#f5f5eb] text-[#1c2026] border-[rgba(28,32,38,0.16)] hover:border-[#3c4489]"
              }`}
            >
              All {activeFacetMeta.title}s ({articles.length})
            </button>

            {facetTerms.map((term) => {
              const active = selectedTerm.toLowerCase() === term.label.toLowerCase();
              return (
                <button
                  key={term.label}
                  type="button"
                  onClick={() => selectFacet(activeFacet, term.label)}
                  className={`px-3.5 py-2 text-sm font-semibold border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#3c4489] text-white border-[#3c4489]"
                      : "bg-[#f5f5eb] text-[#1c2026] border-[rgba(28,32,38,0.16)] hover:border-[#3c4489]"
                  }`}
                >
                  {term.label}{" "}
                  <span className={active ? "text-[#b5edf5]" : "text-[#6c727a]"}>
                    ({term.count})
                  </span>
                </button>
              );
            })}
          </div>

          {matchingArticles.length === 0 ? (
            <p className="text-sm text-[#4a515a] py-4">
              No published articles assigned to <strong>{selectedTerm}</strong> yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {matchingArticles.map((art) => (
                <Link
                  key={art.id}
                  href={getArticleHref(art.slug)}
                  className="group border border-[rgba(28,32,38,0.12)] bg-[#faf8f2] hover:border-[#3c4489] transition-colors flex flex-col"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#eae8dc]">
                    <img
                      src={art.coverImage}
                      alt={art.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[0.68rem] uppercase tracking-[0.1em] font-bold text-[#3c4489] mb-1">
                        {art[activeFacet]} &bull; {art.century}
                      </p>
                      <h4 className="font-display text-xl font-bold text-[#1c2026] group-hover:text-[#3c4489] leading-snug mb-2">
                        {art.title}
                      </h4>
                      <p className="text-xs text-[#4a515a] line-clamp-2">{art.excerpt}</p>
                    </div>
                    <p className="text-[0.72rem] text-[#6c727a] mt-3 pt-2 border-t border-[rgba(28,32,38,0.08)]">
                      {formatEditorialDate(art.publishedAt)} &bull; {art.state}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Understanding Parliament 2-Column Split (Accordion + Archival Engraving) */}
      <section
        id="understanding"
        className="bg-[#ffffff] border-y border-[rgba(28,32,38,0.14)] py-14"
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1c2026] mb-3">
                Understanding Parliament &amp; Public History
              </h2>
              <p className="text-[#4a515a] text-sm sm:text-base leading-relaxed mb-7 max-w-2xl">
                How do parliamentary traditions connect across eras, nations, and local
                communities? Expand the editorial notes below to explore our catalog
                methodology.
              </p>

              <div className="border-t border-[rgba(28,32,38,0.16)]">
                {UNDERSTANDING_ITEMS.map((item, idx) => {
                  const isOpen = openAccordion === idx;
                  return (
                    <div
                      key={item.question}
                      className="border-b border-[rgba(28,32,38,0.16)]"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenAccordion(isOpen ? null : idx)}
                        className="w-full py-4 flex items-center justify-between gap-4 text-left font-semibold text-[#1c2026] hover:text-[#3c4489] cursor-pointer"
                        aria-expanded={isOpen}
                      >
                        <span className="text-[0.98rem]">{item.question}</span>
                        {isOpen ? (
                          <Minus className="w-4 h-4 shrink-0 text-[#3c4489]" />
                        ) : (
                          <Plus className="w-4 h-4 shrink-0 text-[#3c4489]" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="pb-4 pr-8 text-sm text-[#4a515a] leading-relaxed">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5">
              <figure className="bg-[#f5f5eb] p-4 border border-[rgba(28,32,38,0.14)]">
                <img
                  src="/images/facet-collection.jpg"
                  alt="Archival engraving of a parliamentary research library reading room"
                  className="w-full aspect-square object-cover"
                />
                <figcaption className="text-xs text-[#4a515a] mt-3 leading-relaxed">
                  Archival study of a domed parliamentary research reading gallery.
                  Curated collections connect constitutional charters, local court
                  records, and oral histories.
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Split Separated by Vertical Dotted Rule (History of Parliament signature) */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative">
          <div className="md:pr-6">
            <h3 className="font-display text-3xl font-bold text-[#1c2026] mb-3">
              State &amp; Local Heritage
            </h3>
            <p className="text-sm text-[#4a515a] leading-relaxed mb-5">
              Trace how civic institutions, rural infrastructure, and town-hall debates
              took shape across Virginia, Massachusetts, Pennsylvania, West Virginia,
              Kentucky, and beyond.
            </p>
            <Link
              href="/?state=West%20Virginia#feed"
              className="inline-block px-5 py-2.5 border-2 border-[#1c2026] text-sm font-semibold hover:bg-[#1c2026] hover:text-white transition-colors rounded-[4px]"
            >
              Browse State Dispatches
            </Link>
          </div>

          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px hop-vertical-dotted" />

          <div className="md:pl-6">
            <h3 className="font-display text-3xl font-bold text-[#1c2026] mb-3">
              Publish Your Batch
            </h3>
            <p className="text-sm text-[#4a515a] leading-relaxed mb-5">
              Ready to replace the starter articles with your own editorial batch? Open
              the custom Node.js Admin CMS to compose, feature, tag, or bulk-import
              posts in seconds.
            </p>
            <Link
              href="/admin"
              className="inline-block px-5 py-2.5 border-2 border-[#3c4489] text-[#3c4489] text-sm font-semibold hover:bg-[#3c4489] hover:text-white transition-colors rounded-[4px]"
            >
              Open Admin CMS
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

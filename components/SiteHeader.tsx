"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useRef, useState } from "react";
import { ChevronDown, MapPin, Menu, Search, X } from "lucide-react";
import { PortcullisEmblem } from "./PortcullisEmblem";
import { FacetCount, US_STATES } from "@/lib/types";
import { fetchLiveMeta } from "@/lib/article-utils";
import { SEED_ARTICLES } from "@/lib/seed-data";
import { computeTaxonomySummary } from "@/lib/article-utils";

function HeaderSearchForm({
  initialQuery,
  onSubmitQuery,
  variant = "desktop",
}: {
  initialQuery: string;
  onSubmitQuery: (query: string) => void;
  variant?: "desktop" | "mobile";
}) {
  const [value, setValue] = useState(initialQuery);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmitQuery(value.trim());
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={
        variant === "mobile"
          ? "flex items-center w-full bg-[#ffffff] border border-[#949494] rounded-full p-1"
          : "hidden md:flex items-center w-[280px] xl:w-[300px] h-[54px] bg-[#ffffff] border border-[#949494] rounded-full p-1"
      }
    >
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search archive..."
        aria-label="Search articles"
        className="flex-1 min-w-0 h-full px-4 bg-transparent rounded-full text-sm text-[#000000] placeholder:text-[#6c727a] focus:outline-none"
      />
      <button
        type="submit"
        aria-label="Run search"
        className="ml-2 w-[64px] h-[44px] rounded-full bg-[#f5f5eb] hover:bg-[#3b2416] text-[#000000] hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
      >
        <Search className="w-5 h-5" />
      </button>
    </form>
  );
}

function HeaderContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentQuery = searchParams.get("q") || "";
  const activeFacet = searchParams.get("facet") || "";
  const activeTerm = searchParams.get("term") || "";

  const [openMenu, setOpenMenu] = useState<"browse" | "archive" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [stateFilter, setStateFilter] = useState("");
  const [placesCounts, setPlacesCounts] = useState<FacetCount[]>(
    () => computeTaxonomySummary(SEED_ARTICLES).places
  );
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let active = true;
    fetchLiveMeta().then((meta) => {
      if (active && meta) {
        setPlacesCounts(meta.places);
      }
    });
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const placeCountMap = new Map(
    placesCounts.map((p) => [p.label.toLowerCase(), p.count])
  );

  const filteredStates = US_STATES.filter((st) =>
    st.toLowerCase().includes(stateFilter.trim().toLowerCase())
  );

  function selectState(stateName: string) {
    setOpenMenu(null);
    setMobileOpen(false);
    if (!stateName) {
      router.push("/?facet=places#archive-results");
      return;
    }
    router.push(
      `/?facet=places&term=${encodeURIComponent(stateName)}#archive-results`
    );
  }

  function handleSearchSubmit(queryText: string) {
    setOpenMenu(null);
    setMobileOpen(false);
    const params = new URLSearchParams(pathname === "/" ? searchParams.toString() : "");
    if (queryText) {
      params.set("q", queryText);
    } else {
      params.delete("q");
    }
    const qs = params.toString();
    router.push(qs ? `/?${qs}#archive-results` : "/#archive-results");
  }

  return (
    <header ref={headerRef} className="bg-[#f5f5eb]">
      <div className="max-w-[1152px] mx-auto px-4 sm:px-8 py-6 flex items-center justify-between gap-6">
        {/* Left: Anonymous Society Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-3 text-[#000000] hover:text-[#3b2416] transition-colors shrink-0"
        >
          <PortcullisEmblem className="w-11 h-11 text-[#3b2416]" />
          <div className="leading-tight">
            <span className="font-display text-[1.4rem] sm:text-[1.6rem] font-bold tracking-tight block">
              Century Fellowship
            </span>
            <span className="font-display text-[1.15rem] sm:text-[1.25rem] font-semibold tracking-tight block -mt-1">
              Society
            </span>
          </div>
        </Link>

        {/* Center: Clean Top Menu */}
        <nav className="hidden lg:flex items-center gap-5 text-[16.7px] font-semibold text-[#000000]">
          <Link
            href="/#latest-posts"
            className="py-1.5 hover:text-[#26523c] transition-colors"
          >
            Latest Posts
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setOpenMenu("browse")}
            onMouseLeave={() => setOpenMenu((cur) => (cur === "browse" ? null : cur))}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "browse" ? null : "browse")}
              aria-expanded={openMenu === "browse"}
              className="inline-flex items-center gap-1 py-1.5 hover:text-[#26523c] transition-colors cursor-pointer"
            >
              <span>Browse</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {openMenu === "browse" && (
              <div className="absolute left-0 top-full pt-1 w-48 z-50">
                <div className="bg-[#f5f5eb] border border-[rgba(0,0,0,0.16)] shadow-lg py-1.5">
                  {[
                    { label: "Theme", href: "/?facet=theme#archive-results" },
                    { label: "Period", href: "/?facet=period#archive-results" },
                    { label: "People", href: "/?facet=people#archive-results" },
                    { label: "Places", href: "/?facet=places#archive-results" },
                    { label: "Things", href: "/?facet=things#archive-results" },
                  ].map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpenMenu(null)}
                      className="block px-4 py-2 text-sm font-semibold text-[#000000] hover:bg-[#ffffff] hover:text-[#3b2416]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ARCHIVE Dropdown with all 50 U.S. States */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu("archive")}
            onMouseLeave={() => setOpenMenu((cur) => (cur === "archive" ? null : cur))}
          >
            <button
              type="button"
              data-testid="archive-dropdown-trigger"
              onClick={() => setOpenMenu(openMenu === "archive" ? null : "archive")}
              aria-expanded={openMenu === "archive"}
              className="inline-flex items-center gap-1 py-1.5 hover:text-[#26523c] transition-colors cursor-pointer"
            >
              <span>Archive</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {openMenu === "archive" && (
              <div
                data-testid="archive-states-menu"
                className="absolute left-0 top-full pt-1 w-72 z-50"
              >
                <div className="bg-[#3b2416] text-white border border-[rgba(255,255,255,0.16)] shadow-2xl">
                  <div className="px-4 py-2.5 border-b border-white/15 flex items-center justify-between text-xs uppercase tracking-wider font-bold text-[#b5edf5]">
                    <Link
                      href="/#archive-browse"
                      onClick={() => setOpenMenu(null)}
                      className="hover:underline"
                    >
                      Browse Archive Grid
                    </Link>
                    <Link
                      href="/explore/"
                      onClick={() => setOpenMenu(null)}
                      className="text-white/80 hover:text-white"
                    >
                      Directory &rarr;
                    </Link>
                  </div>

                  <div className="p-2.5 border-b border-white/15">
                    <div className="flex items-center gap-1.5 text-[0.68rem] uppercase tracking-[0.12em] font-bold text-white/75 mb-1.5 px-1">
                      <MapPin className="w-3 h-3 text-[#b5edf5]" />
                      <span>50 U.S. States Geography</span>
                    </div>
                    <input
                      type="search"
                      value={stateFilter}
                      onChange={(e) => setStateFilter(e.target.value)}
                      placeholder="Filter 50 states..."
                      aria-label="Filter U.S. states"
                      className="w-full h-8 px-2.5 bg-[#2a190f] border border-white/20 text-xs text-white placeholder:text-white/50 focus:outline-none focus:border-[#b5edf5]"
                    />
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-white/10">
                    {filteredStates.length === 0 ? (
                      <p className="px-4 py-3 text-xs text-white/70">
                        No matching state.
                      </p>
                    ) : (
                      filteredStates.map((stateName) => {
                        const count = placeCountMap.get(stateName.toLowerCase()) ?? 0;
                        const isSelected =
                          activeFacet === "places" &&
                          activeTerm.toLowerCase() === stateName.toLowerCase();
                        return (
                          <button
                            key={stateName}
                            type="button"
                            onClick={() => selectState(stateName)}
                            className={`w-full text-left px-4 py-2 text-sm flex items-center justify-between hover:bg-white/10 cursor-pointer transition-colors ${
                              isSelected ? "bg-white/15 font-bold text-[#b5edf5]" : ""
                            }`}
                          >
                            <span>{stateName}</span>
                            <span
                              className={`text-xs ${
                                count > 0 ? "text-[#b5edf5]" : "text-white/40"
                              }`}
                            >
                              {count}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/admin/"
            className={`py-1.5 transition-colors ${
              pathname.startsWith("/admin")
                ? "text-[#3b2416] underline underline-offset-4"
                : "hover:text-[#26523c]"
            }`}
          >
            Editorial
          </Link>
        </nav>

        {/* Right: Pill Search Input */}
        <div className="flex items-center gap-2">
          <HeaderSearchForm
            key={`desktop-${currentQuery}`}
            initialQuery={currentQuery}
            onSubmitQuery={handleSearchSubmit}
            variant="desktop"
          />

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded border border-[rgba(0,0,0,0.2)] text-[#000000]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[rgba(0,0,0,0.12)] px-4 pb-5 pt-4 space-y-4">
          <HeaderSearchForm
            key={`mobile-${currentQuery}`}
            initialQuery={currentQuery}
            onSubmitQuery={handleSearchSubmit}
            variant="mobile"
          />
          <div className="flex flex-wrap gap-3 text-sm font-semibold">
            <Link href="/#latest-posts" onClick={() => setMobileOpen(false)}>
              Latest Posts
            </Link>
            <Link href="/?facet=theme#archive-results" onClick={() => setMobileOpen(false)}>
              Theme
            </Link>
            <Link href="/?facet=period#archive-results" onClick={() => setMobileOpen(false)}>
              Period
            </Link>
            <Link href="/?facet=people#archive-results" onClick={() => setMobileOpen(false)}>
              People
            </Link>
            <Link href="/?facet=places#archive-results" onClick={() => setMobileOpen(false)}>
              Places
            </Link>
            <Link href="/?facet=things#archive-results" onClick={() => setMobileOpen(false)}>
              Things
            </Link>
            <Link href="/admin/" onClick={() => setMobileOpen(false)}>
              Editorial
            </Link>
          </div>
          <div>
            <label
              htmlFor="mobile-state-select"
              className="block text-xs uppercase tracking-wider font-bold text-[#3b2416] mb-1"
            >
              Archive — U.S. States (50)
            </label>
            <select
              id="mobile-state-select"
              value={activeFacet === "places" ? activeTerm : ""}
              onChange={(e) => selectState(e.target.value)}
              className="w-full h-10 px-3 bg-[#3b2416] text-white text-sm rounded"
            >
              <option value="">Select a U.S. State...</option>
              {US_STATES.map((st) => (
                <option key={st} value={st}>
                  {st} ({placeCountMap.get(st.toLowerCase()) ?? 0})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteHeader() {
  return (
    <Suspense fallback={<header className="bg-[#f5f5eb] h-[104px]" />}>
      <HeaderContent />
    </Suspense>
  );
}

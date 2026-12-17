"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, PenSquare, Search, X } from "lucide-react";
import { PortcullisEmblem } from "./PortcullisEmblem";
import {
  APPALACHIAN_AND_REGIONAL_STATES,
  CENTURIES,
  FacetCount,
  SUBJECTS,
} from "@/lib/types";
import { fetchLiveMeta } from "@/lib/article-utils";

interface SiteHeaderProps {
  stateCounts: FacetCount[];
  subjectCounts: FacetCount[];
}

function HeaderSearchForm({
  initialQuery,
  onSubmitQuery,
  placeholder,
  variant = "desktop",
}: {
  initialQuery: string;
  onSubmitQuery: (query: string) => void;
  placeholder: string;
  variant?: "desktop" | "mobile";
}) {
  const [value, setValue] = useState(initialQuery);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmitQuery(value.trim());
  }

  if (variant === "mobile") {
    return (
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          aria-label="Search articles"
          className="flex-1 h-10 px-4 rounded-full bg-[#f5f5eb] border border-[rgba(28,32,38,0.2)] text-sm"
        />
        <button
          type="submit"
          aria-label="Run search"
          className="w-10 h-10 rounded-full bg-[#3c4489] text-white flex items-center justify-center cursor-pointer"
        >
          <Search className="w-4 h-4" />
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="hidden md:flex items-center">
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label="Search articles"
        className="w-52 xl:w-64 h-10 px-4 rounded-full bg-[#f5f5eb] border border-[rgba(28,32,38,0.18)] text-sm text-[#1c2026] placeholder:text-[#6c727a] focus:outline-none focus:border-[#3c4489]"
      />
      <button
        type="submit"
        aria-label="Run search"
        className="ml-2.5 w-10 h-10 rounded-full bg-[#f5f5eb] border border-[rgba(28,32,38,0.18)] flex items-center justify-center text-[#1c2026] hover:bg-[#3c4489] hover:text-white hover:border-[#3c4489] transition-colors cursor-pointer"
      >
        <Search className="w-4 h-4" />
      </button>
    </form>
  );
}

function HeaderContent({ stateCounts, subjectCounts }: SiteHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeCentury = searchParams.get("century") || "";
  const activeState = searchParams.get("state") || "";
  const activeSubject = searchParams.get("subject") || "";
  const currentQuery = searchParams.get("q") || "";

  const [openMenu, setOpenMenu] = useState<"explore" | "state" | "subject" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [liveStateCounts, setLiveStateCounts] = useState<FacetCount[]>(stateCounts);
  const [liveSubjectCounts, setLiveSubjectCounts] = useState<FacetCount[]>(subjectCounts);

  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let active = true;
    fetchLiveMeta().then((meta) => {
      if (!active || !meta) return;
      setLiveStateCounts(meta.states);
      setLiveSubjectCounts(meta.subjects);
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

  const stateCountMap = new Map(liveStateCounts.map((s) => [s.label, s.count]));
  const subjectCountMap = new Map(liveSubjectCounts.map((s) => [s.label, s.count]));

  const allStates = Array.from(
    new Set([
      ...APPALACHIAN_AND_REGIONAL_STATES,
      ...liveStateCounts.map((s) => s.label),
    ])
  ).sort((a, b) => a.localeCompare(b));

  const allSubjects = Array.from(
    new Set([...SUBJECTS, ...liveSubjectCounts.map((s) => s.label)])
  );

  function navigateWithFilter(key: string, value: string) {
    setOpenMenu(null);
    setMobileOpen(false);
    const params = new URLSearchParams(pathname === "/" ? searchParams.toString() : "");
    if (!value || value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `/?${qs}#feed` : "/#feed");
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
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `/?${qs}#feed` : "/#feed");
  }

  return (
    <header
      ref={headerRef}
      className="bg-[#ffffff] border-b border-[rgba(28,32,38,0.14)] sticky top-0 z-40"
    >
      {/* Row 1: History of Parliament Masthead & Pill Search */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 text-[#1c2026] hover:text-[#3c4489] transition-colors shrink-0"
        >
          <PortcullisEmblem className="w-10 h-10 text-[#3c4489]" />
          <div className="leading-none">
            <span className="font-display text-[1.45rem] sm:text-[1.7rem] font-bold tracking-tight block">
              History of Parliament
            </span>
            <span className="text-[0.68rem] uppercase tracking-[0.14em] text-[#6c727a] font-semibold mt-0.5 block">
              Public History &amp; Editorial Archive
            </span>
          </div>
        </Link>

        {/* Primary Desktop Links */}
        <nav className="hidden lg:flex items-center gap-7 text-[0.98rem] font-semibold text-[#1c2026]">
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu("explore")}
            onMouseLeave={() => setOpenMenu((cur) => (cur === "explore" ? null : cur))}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "explore" ? null : "explore")}
              className={`inline-flex items-center gap-1 py-1.5 transition-colors hover:text-[#26523c] ${
                pathname.startsWith("/explore") ? "text-[#3c4489]" : ""
              }`}
              aria-expanded={openMenu === "explore"}
            >
              <span>Explore</span>
              <ChevronDown className="w-4 h-4 opacity-70" />
            </button>
            {openMenu === "explore" && (
              <div className="absolute left-0 top-full pt-1 w-60 z-50">
                <div className="bg-[#ffffff] border border-[rgba(28,32,38,0.16)] shadow-lg py-2">
                  <Link
                    href="/explore"
                    onClick={() => setOpenMenu(null)}
                    className="block px-4 py-2 text-sm font-bold text-[#3c4489] hover:bg-[#f5f5eb] border-b border-[rgba(28,32,38,0.08)]"
                  >
                    Explore Archive Hub
                  </Link>
                  {[
                    { label: "By Theme", href: "/explore?facet=theme#facet-directory" },
                    { label: "By Period", href: "/explore?facet=period#facet-directory" },
                    {
                      label: "By Prime Minister",
                      href: "/explore?facet=primeMinister#facet-directory",
                    },
                    { label: "By Monarch", href: "/explore?facet=monarch#facet-directory" },
                    {
                      label: "By Collection",
                      href: "/explore?facet=collection#facet-directory",
                    },
                  ].map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpenMenu(null)}
                      className="block px-4 py-2 text-sm font-medium text-[#1c2026] hover:bg-[#f5f5eb] hover:text-[#26523c]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/#feed"
            className="py-1.5 hover:text-[#26523c] transition-colors"
          >
            Latest Posts
          </Link>

          <Link
            href="/explore#understanding"
            className="py-1.5 hover:text-[#26523c] transition-colors"
          >
            Understanding
          </Link>

          <Link
            href="/admin"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-sm font-semibold transition-colors ${
              pathname.startsWith("/admin")
                ? "bg-[#3c4489] text-white border-[#3c4489]"
                : "border-[rgba(28,32,38,0.22)] text-[#1c2026] hover:border-[#3c4489] hover:text-[#3c4489]"
            }`}
          >
            <PenSquare className="w-3.5 h-3.5" />
            <span>Admin CMS</span>
          </Link>
        </nav>

        {/* Pill Search + Detached Circular Search Button (History of Parliament signature) */}
        <div className="flex items-center gap-2">
          <HeaderSearchForm
            key={`desktop-${currentQuery}`}
            initialQuery={currentQuery}
            onSubmitQuery={handleSearchSubmit}
            placeholder="Search articles, eras, states..."
            variant="desktop"
          />

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded border border-[rgba(28,32,38,0.2)] text-[#1c2026]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Row 2: Century Timeline + Subject Matter + "By State" Dropdown (Appalachian History hairline bar) */}
      <div className="hidden lg:block border-t border-[rgba(28,32,38,0.14)] bg-[#ffffff]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span className="text-[0.7rem] uppercase tracking-[0.12em] font-bold text-[#6c727a] mr-3">
              Timeline
            </span>
            <button
              type="button"
              onClick={() => navigateWithFilter("century", "all")}
              className={`px-3.5 py-2.5 text-[0.9rem] font-medium border-t-2 transition-colors cursor-pointer ${
                pathname === "/" && !activeCentury
                  ? "border-[#1c2026] text-[#1c2026] font-semibold"
                  : "border-transparent text-[#4a515a] hover:text-[#1c2026]"
              }`}
            >
              All Eras
            </button>
            {CENTURIES.map((century) => {
              const isActive = activeCentury.toLowerCase() === century.toLowerCase();
              return (
                <button
                  key={century}
                  type="button"
                  onClick={() => navigateWithFilter("century", century)}
                  className={`px-3.5 py-2.5 text-[0.9rem] font-medium border-t-2 transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#1c2026] text-[#1c2026] font-semibold"
                      : "border-transparent text-[#4a515a] hover:text-[#1c2026]"
                  }`}
                >
                  {century}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-6">
            {/* Subject Matter Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu("subject")}
              onMouseLeave={() => setOpenMenu((cur) => (cur === "subject" ? null : cur))}
            >
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === "subject" ? null : "subject")}
                aria-expanded={openMenu === "subject"}
                className={`inline-flex items-center gap-1.5 py-2.5 text-[0.9rem] font-medium border-t-2 cursor-pointer transition-colors ${
                  activeSubject
                    ? "border-[#3c4489] text-[#3c4489] font-semibold"
                    : "border-transparent text-[#4a515a] hover:text-[#1c2026]"
                }`}
              >
                <span>
                  {activeSubject ? `Subject: ${activeSubject}` : "Subject Matter"}
                </span>
                <ChevronDown className="w-3.5 h-3.5 opacity-75" />
              </button>

              {openMenu === "subject" && (
                <div className="absolute right-0 top-full w-64 bg-[#303030] text-white shadow-xl z-50">
                  <button
                    type="button"
                    onClick={() => navigateWithFilter("subject", "all")}
                    className="w-full text-left px-4 py-2.5 text-sm hover:bg-[rgba(255,255,255,0.1)] border-b border-[rgba(255,255,255,0.1)] flex items-center justify-between cursor-pointer"
                  >
                    <span>All Subjects</span>
                  </button>
                  {allSubjects.map((subject) => (
                    <button
                      key={subject}
                      type="button"
                      onClick={() => navigateWithFilter("subject", subject)}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-[rgba(255,255,255,0.1)] border-b border-[rgba(255,255,255,0.1)] last:border-b-0 flex items-center justify-between cursor-pointer"
                    >
                      <span>{subject}</span>
                      <span className="text-xs text-white/60">
                        {subjectCountMap.get(subject) ?? 0}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* "By State" Dark Charcoal Dropdown (Appalachian History Signature) */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu("state")}
              onMouseLeave={() => setOpenMenu((cur) => (cur === "state" ? null : cur))}
            >
              <button
                type="button"
                data-testid="by-state-trigger"
                onClick={() => setOpenMenu(openMenu === "state" ? null : "state")}
                aria-expanded={openMenu === "state"}
                className={`inline-flex items-center gap-1.5 py-2.5 text-[0.9rem] font-medium border-t-2 cursor-pointer transition-colors ${
                  activeState
                    ? "border-[#1c2026] text-[#1c2026] font-semibold"
                    : "border-transparent text-[#4a515a] hover:text-[#1c2026]"
                }`}
              >
                <span>{activeState ? `State: ${activeState}` : "By State"}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-75" />
              </button>

              {openMenu === "state" && (
                <div
                  data-testid="by-state-menu"
                  className="absolute right-0 top-full w-60 max-h-[420px] overflow-y-auto bg-[#303030] text-white shadow-2xl z-50"
                >
                  <button
                    type="button"
                    onClick={() => navigateWithFilter("state", "all")}
                    className="w-full text-left px-4 py-2.5 text-sm font-semibold hover:bg-[rgba(255,255,255,0.1)] border-b border-[rgba(255,255,255,0.1)] flex items-center justify-between cursor-pointer"
                  >
                    <span>All States &amp; Regions</span>
                  </button>
                  {allStates.map((stateName) => {
                    const count = stateCountMap.get(stateName) ?? 0;
                    const isSelected = activeState.toLowerCase() === stateName.toLowerCase();
                    return (
                      <button
                        key={stateName}
                        type="button"
                        onClick={() => navigateWithFilter("state", stateName)}
                        className={`w-full text-left px-4 py-2.5 text-sm hover:bg-[rgba(255,255,255,0.12)] border-b border-[rgba(255,255,255,0.1)] last:border-b-0 flex items-center justify-between cursor-pointer ${
                          isSelected ? "bg-[rgba(255,255,255,0.16)] font-semibold" : ""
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
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[rgba(28,32,38,0.14)] bg-[#ffffff] px-4 py-4 space-y-4">
          <HeaderSearchForm
            key={`mobile-${currentQuery}`}
            initialQuery={currentQuery}
            onSubmitQuery={handleSearchSubmit}
            placeholder="Search archive..."
            variant="mobile"
          />

          <div className="flex flex-wrap gap-2">
            <Link
              href="/explore"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-1.5 text-sm font-semibold bg-[#3c4489] text-white rounded"
            >
              Explore Archive
            </Link>
            <Link
              href="/#feed"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-1.5 text-sm font-semibold border border-[rgba(28,32,38,0.2)] rounded"
            >
              Latest Posts
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-1.5 text-sm font-semibold border border-[rgba(28,32,38,0.2)] rounded"
            >
              Admin CMS
            </Link>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wider font-bold text-[#6c727a] mb-2">
              Timeline
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => navigateWithFilter("century", "all")}
                className="px-2.5 py-1 text-xs border border-[rgba(28,32,38,0.2)] rounded"
              >
                All Eras
              </button>
              {CENTURIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => navigateWithFilter("century", c)}
                  className="px-2.5 py-1 text-xs border border-[rgba(28,32,38,0.2)] rounded"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs uppercase tracking-wider font-bold text-[#6c727a] mb-1">
                By State
              </label>
              <select
                value={activeState || "all"}
                onChange={(e) => navigateWithFilter("state", e.target.value)}
                className="w-full h-9 px-2 text-sm bg-[#303030] text-white rounded"
              >
                <option value="all">All States</option>
                {allStates.map((s) => (
                  <option key={s} value={s}>
                    {s} ({stateCountMap.get(s) ?? 0})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider font-bold text-[#6c727a] mb-1">
                Subject
              </label>
              <select
                value={activeSubject || "all"}
                onChange={(e) => navigateWithFilter("subject", e.target.value)}
                className="w-full h-9 px-2 text-sm bg-[#f5f5eb] border border-[rgba(28,32,38,0.2)] rounded"
              >
                <option value="all">All Subjects</option>
                {allSubjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteHeader(props: SiteHeaderProps) {
  return (
    <Suspense
      fallback={
        <header className="bg-white border-b border-[rgba(28,32,38,0.14)] h-[112px]" />
      }
    >
      <HeaderContent {...props} />
    </Suspense>
  );
}

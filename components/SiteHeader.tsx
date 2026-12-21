"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { PortcullisEmblem } from "./PortcullisEmblem";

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

  const [browseOpen, setBrowseOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setBrowseOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  function handleSearchSubmit(queryText: string) {
    setBrowseOpen(false);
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

        {/* Center: Clean Top Menu matching reference */}
        <nav className="hidden lg:flex items-center gap-5 text-[16.7px] font-semibold text-[#000000]">
          <Link
            href="/#latest-posts"
            className="py-1.5 hover:text-[#26523c] transition-colors"
          >
            Latest Posts
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setBrowseOpen(true)}
            onMouseLeave={() => setBrowseOpen(false)}
          >
            <button
              type="button"
              onClick={() => setBrowseOpen((prev) => !prev)}
              aria-expanded={browseOpen}
              className="inline-flex items-center gap-1 py-1.5 hover:text-[#26523c] transition-colors cursor-pointer"
            >
              <span>Browse</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {browseOpen && (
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
                      onClick={() => setBrowseOpen(false)}
                      className="block px-4 py-2 text-sm font-semibold text-[#000000] hover:bg-[#ffffff] hover:text-[#3b2416]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/#archive-browse"
            className="py-1.5 hover:text-[#26523c] transition-colors"
          >
            Archive
          </Link>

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

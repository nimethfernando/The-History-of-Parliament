"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Search } from "lucide-react";
import { PortcullisEmblem } from "./PortcullisEmblem";
import { SITE_CONFIG } from "@/lib/site-config";

export function SiteFooter() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/?q=${encodeURIComponent(q)}#archive-results` : "/#archive-results");
  }

  return (
    <footer className="bg-[#f5f5eb] mt-10 pb-12">
      <div className="max-w-[1152px] mx-auto px-4 sm:px-8 pt-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left 66% — 3 Clean Anonymous Columns */}
          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-6">
            <div>
              <h3 className="text-[18px] font-extrabold text-[#000000] mb-3">
                Explore
              </h3>
              <ul className="space-y-2.5 text-[14.35px] font-semibold text-[#000000]">
                <li>
                  <Link href="/?facet=theme#archive-results" className="hover:text-[#26523c]">
                    Theme
                  </Link>
                </li>
                <li>
                  <Link href="/?facet=period#archive-results" className="hover:text-[#26523c]">
                    Period
                  </Link>
                </li>
                <li>
                  <Link href="/?facet=people#archive-results" className="hover:text-[#26523c]">
                    People
                  </Link>
                </li>
                <li>
                  <Link href="/?facet=places#archive-results" className="hover:text-[#26523c]">
                    Places
                  </Link>
                </li>
                <li>
                  <Link href="/?facet=things#archive-results" className="hover:text-[#26523c]">
                    Things
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[18px] font-extrabold text-[#000000] mb-3">
                Periods
              </h3>
              <ul className="space-y-2.5 text-[14.35px] font-semibold text-[#000000]">
                <li>
                  <Link
                    href="/?facet=period&term=Pre-1700#archive-results"
                    className="hover:text-[#26523c]"
                  >
                    Pre-1700
                  </Link>
                </li>
                <li>
                  <Link
                    href="/?facet=period&term=1700s#archive-results"
                    className="hover:text-[#26523c]"
                  >
                    1700s
                  </Link>
                </li>
                <li>
                  <Link
                    href="/?facet=period&term=1800s#archive-results"
                    className="hover:text-[#26523c]"
                  >
                    1800s
                  </Link>
                </li>
                <li>
                  <Link
                    href="/?facet=period&term=1900s#archive-results"
                    className="hover:text-[#26523c]"
                  >
                    1900s
                  </Link>
                </li>
                <li>
                  <Link
                    href="/?facet=period&term=2000s#archive-results"
                    className="hover:text-[#26523c]"
                  >
                    2000s
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[18px] font-extrabold text-[#000000] mb-3">
                Archive
              </h3>
              <ul className="space-y-2.5 text-[14.35px] font-semibold text-[#000000]">
                <li>
                  <Link href="/#latest-posts" className="hover:text-[#26523c]">
                    Latest Posts
                  </Link>
                </li>
                <li>
                  <Link href="/#archive-browse" className="hover:text-[#26523c]">
                    Browse Archive
                  </Link>
                </li>
                <li>
                  <Link href="/explore/" className="hover:text-[#26523c]">
                    Explore Directory
                  </Link>
                </li>
                <li>
                  <Link href="/admin/" className="hover:text-[#3b2416]">
                    Editorial Studio
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Right 34% — Centered Society Mark & Pill Search */}
          <div className="md:col-span-4 flex flex-col items-start md:items-center">
            <Link href="/" className="flex items-center gap-3 text-[#000000] mb-5">
              <PortcullisEmblem className="w-11 h-11 text-[#3b2416]" />
              <div className="leading-tight">
                <span className="font-display text-2xl font-bold block">
                  Century Fellowship
                </span>
                <span className="font-display text-lg font-semibold block -mt-1">
                  Society
                </span>
              </div>
            </Link>

            <form
              onSubmit={handleSearch}
              className="flex items-center w-full max-w-[260px] h-[52px] bg-[#ffffff] border border-[#949494] rounded-full p-1"
            >
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                aria-label="Footer search"
                className="flex-1 min-w-0 h-full px-3.5 bg-transparent rounded-full text-sm text-[#000000] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Submit footer search"
                className="ml-1.5 w-[56px] h-[42px] rounded-full bg-[#f5f5eb] hover:bg-[#3b2416] text-[#000000] hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            <address className="not-italic text-xs text-[#404040] leading-relaxed mt-4 md:text-center">
              {SITE_CONFIG.address.street}
              <br />
              {SITE_CONFIG.address.city}, {SITE_CONFIG.address.state}{" "}
              {SITE_CONFIG.address.postalCode}
            </address>
          </div>
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { PortcullisEmblem } from "./PortcullisEmblem";

export function SiteFooter() {
  return (
    <footer className="bg-[#ffffff] border-t border-[rgba(28,32,38,0.14)] mt-16">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-2">
            <h3 className="text-xs uppercase tracking-[0.14em] font-bold text-[#1c2026] mb-4">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-[#4a515a]">
              <li>
                <Link href="/explore?facet=theme#facet-directory" className="hover:text-[#26523c]">
                  Theme
                </Link>
              </li>
              <li>
                <Link href="/explore?facet=period#facet-directory" className="hover:text-[#26523c]">
                  Period
                </Link>
              </li>
              <li>
                <Link
                  href="/explore?facet=primeMinister#facet-directory"
                  className="hover:text-[#26523c]"
                >
                  Prime Minister
                </Link>
              </li>
              <li>
                <Link href="/explore?facet=monarch#facet-directory" className="hover:text-[#26523c]">
                  Monarch
                </Link>
              </li>
              <li>
                <Link
                  href="/explore?facet=collection#facet-directory"
                  className="hover:text-[#26523c]"
                >
                  Collection
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs uppercase tracking-[0.14em] font-bold text-[#1c2026] mb-4">
              Timeline &amp; States
            </h3>
            <ul className="space-y-2 text-sm text-[#4a515a]">
              <li>
                <Link href="/?century=Pre-1700#feed" className="hover:text-[#26523c]">
                  Pre-1700 &amp; Early Modern
                </Link>
              </li>
              <li>
                <Link href="/?century=1700s#feed" className="hover:text-[#26523c]">
                  1700s — Georgian &amp; Colonial
                </Link>
              </li>
              <li>
                <Link href="/?century=1800s#feed" className="hover:text-[#26523c]">
                  1800s — Reform &amp; Republic
                </Link>
              </li>
              <li>
                <Link href="/?century=1900s#feed" className="hover:text-[#26523c]">
                  1900s — Modern(ish) Era
                </Link>
              </li>
              <li>
                <Link href="/?state=Virginia#feed" className="hover:text-[#26523c]">
                  By State Archive
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs uppercase tracking-[0.14em] font-bold text-[#1c2026] mb-4">
              Editorial Desk
            </h3>
            <ul className="space-y-2 text-sm text-[#4a515a]">
              <li>
                <Link href="/#feed" className="hover:text-[#26523c]">
                  Latest Dispatches
                </Link>
              </li>
              <li>
                <Link href="/explore#understanding" className="hover:text-[#26523c]">
                  Understanding Parliament
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#3c4489] font-semibold">
                  Publish &amp; Batch CMS
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 flex flex-col items-start md:items-end justify-between">
            <div className="flex items-center gap-3 text-[#1c2026]">
              <PortcullisEmblem className="w-9 h-9 text-[#3c4489]" />
              <div>
                <p className="font-display text-xl font-bold leading-tight">
                  The History of Parliament
                </p>
                <p className="text-xs text-[#6c727a]">
                  Political, social, cultural &amp; local history
                </p>
              </div>
            </div>
            <p className="text-xs text-[#6c727a] mt-6 md:text-right">
              Built with Next.js &amp; Node.js. Starter articles are editable or replaceable in{" "}
              <Link href="/admin" className="underline hover:text-[#3c4489]">
                Admin CMS
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

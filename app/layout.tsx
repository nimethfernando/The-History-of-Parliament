import type { Metadata } from "next";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/cormorant-garamond/600-italic.css";
import "@fontsource/source-serif-4/400.css";
import "@fontsource/source-serif-4/600.css";
import "@fontsource/source-serif-4/700.css";
import "@fontsource/source-serif-4/400-italic.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SEED_ARTICLES } from "@/lib/seed-data";
import { computeTaxonomySummary } from "@/lib/article-utils";

export const metadata: Metadata = {
  title: {
    default: "The History of Parliament — Public History & Editorial Archive",
    template: "%s | The History of Parliament",
  },
  description:
    "An authoritative public-history editorial and research hub publishing accessible articles on political, social, cultural, and local history.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const taxonomy = computeTaxonomySummary(SEED_ARTICLES);

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#f5f5eb] text-[#1c2026]">
        <SiteHeader stateCounts={taxonomy.states} subjectCounts={taxonomy.subjects} />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}

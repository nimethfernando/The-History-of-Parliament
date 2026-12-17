import Link from "next/link";
import { ArrowRight, PenSquare } from "lucide-react";
import { Article } from "@/lib/types";
import { formatEditorialDate } from "@/lib/date-format";
import { getArticleHref } from "@/lib/article-utils";

interface HomeHeroProps {
  featuredArticles: Article[];
  fallbackArticles: Article[];
}

export function HomeHero({ featuredArticles, fallbackArticles }: HomeHeroProps) {
  const orderedFeatured = [...featuredArticles].sort(
    (a, b) => (a.featuredRank ?? 99) - (b.featuredRank ?? 99)
  );
  const heroPool = orderedFeatured.length > 0 ? orderedFeatured : fallbackArticles;

  const primary = heroPool[0];
  const secondary = heroPool.slice(1, 4);

  if (!primary) {
    return (
      <section className="bg-[#181c23] text-white border-b border-[rgba(255,255,255,0.12)]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <span className="inline-block px-3 py-1 bg-[#8a2940] text-xs uppercase tracking-[0.14em] font-bold mb-4">
            Editorial Archive Ready
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold max-w-3xl leading-tight mb-4">
            Your Historical Dispatch Begins Here
          </h1>
          <p className="text-white/80 max-w-2xl text-lg leading-relaxed mb-7">
            No articles are currently published. Use the Admin CMS to publish your first
            story, assign Century, Subject, State, Theme, Period, Monarch, or Prime
            Minister tags, or import a batch of articles in seconds.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#8a2940] hover:bg-[#a1324c] text-white font-semibold text-sm transition-colors"
            >
              <PenSquare className="w-4 h-4" />
              <span>Open Admin CMS</span>
            </Link>
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 px-5 py-3 border border-white/30 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
            >
              <span>Browse Explore Architecture</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Featured Stories"
      className="bg-[#161a21] text-white border-b border-[rgba(28,32,38,0.2)]"
    >
      <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-12">
        {/* Bold Hero Image + Primary Feature Story (The History Reader Above-the-Fold Inspiration) */}
        <div className="lg:col-span-8 relative min-h-[420px] sm:min-h-[480px] flex items-end overflow-hidden group">
          <img
            src={primary.coverImage}
            alt={primary.title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(17,20,27,0.18) 0%, rgba(17,20,27,0.58) 45%, rgba(14,17,23,0.95) 100%)",
            }}
          />

          <div className="relative z-10 p-6 sm:p-10 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="px-2.5 py-1 bg-[#8a2940] text-white text-[0.7rem] font-bold uppercase tracking-[0.14em]">
                Feature
              </span>
              <span className="px-2.5 py-1 bg-white/15 backdrop-blur-xs text-[#b5edf5] text-[0.72rem] font-semibold uppercase tracking-[0.1em]">
                {primary.century} &bull; {primary.period}
              </span>
              <span className="text-xs text-white/75 font-medium">
                {primary.state}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-[2.65rem] lg:text-[2.95rem] font-bold leading-[1.08] text-white mb-3">
              <Link
                href={getArticleHref(primary.slug)}
                className="hover:text-[#b5edf5] transition-colors"
              >
                {primary.title}
              </Link>
            </h1>

            <p className="text-white/85 text-[0.98rem] sm:text-[1.05rem] leading-relaxed line-clamp-2 mb-5 max-w-2xl">
              {primary.subtitle || primary.excerpt}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-white/75">
                By <span className="text-white font-semibold">{primary.author.name}</span>{" "}
                &bull; {formatEditorialDate(primary.publishedAt)} &bull;{" "}
                {primary.readingTimeMinutes} min read
              </div>

              <Link
                href={getArticleHref(primary.slug)}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#ffffff] text-[#1c2026] hover:bg-[#b5edf5] text-xs uppercase tracking-[0.1em] font-bold transition-colors"
              >
                <span>Read Feature</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right Rail: FEATURE STORIES */}
        <aside className="lg:col-span-4 bg-[#1c212a] border-t lg:border-t-0 lg:border-l border-white/10 p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/15 pb-3 mb-5">
              <h2 className="text-xs uppercase tracking-[0.18em] font-bold text-[#b5edf5]">
                Featured Stories
              </h2>
              <Link
                href="/explore"
                className="text-xs text-white/70 hover:text-white transition-colors"
              >
                Explore all &rarr;
              </Link>
            </div>

            <div className="space-y-5">
              {secondary.map((item) => (
                <article
                  key={item.id}
                  className="group grid grid-cols-12 gap-3.5 pb-5 border-b border-white/10 last:border-b-0 last:pb-0 items-start"
                >
                  <Link
                    href={getArticleHref(item.slug)}
                    className="col-span-4 aspect-[4/3] overflow-hidden bg-black/40 block"
                  >
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>
                  <div className="col-span-8">
                    <div className="text-[0.68rem] uppercase tracking-[0.1em] font-semibold text-[#b5edf5]/90 mb-1">
                      {item.century} &bull; {item.state}
                    </div>
                    <h3 className="font-display text-[1.12rem] font-bold leading-snug text-white group-hover:text-[#b5edf5] transition-colors">
                      <Link href={getArticleHref(item.slug)}>{item.title}</Link>
                    </h3>
                    <p className="text-[0.74rem] text-white/60 mt-1">
                      {formatEditorialDate(item.publishedAt)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/70">
            <span>Curated by Editorial Desk</span>
            <Link
              href="/admin"
              className="text-[#b5edf5] hover:underline font-semibold"
            >
              Manage Features &rarr;
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}

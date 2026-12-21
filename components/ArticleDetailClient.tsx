"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";
import { Article } from "@/lib/types";
import { formatEditorialDate } from "@/lib/date-format";
import { fetchLiveArticleBySlug, getArticleHref } from "@/lib/article-utils";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { NewsletterCard } from "./NewsletterCard";

interface ArticleDetailClientProps {
  slug: string;
  initialArticle?: Article | null;
  initialPrevious?: Article | null;
  initialNext?: Article | null;
}

export function ArticleDetailClient({
  slug,
  initialArticle = null,
  initialPrevious = null,
  initialNext = null,
}: ArticleDetailClientProps) {
  const [article, setArticle] = useState<Article | null>(initialArticle);
  const [previous, setPrevious] = useState<Article | null>(initialPrevious);
  const [next, setNext] = useState<Article | null>(initialNext);
  const [loading, setLoading] = useState<boolean>(!initialArticle && Boolean(slug));

  useEffect(() => {
    if (!slug) return;
    let active = true;
    fetchLiveArticleBySlug(slug)
      .then((res) => {
        if (!active || !res) return;
        setArticle(res.article);
        setPrevious(res.previous);
        setNext(res.next);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading && !article) {
    return (
      <div className="max-w-[1152px] mx-auto px-4 sm:px-8 py-16 text-center text-[#404040]">
        Loading article from archive...
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-[760px] mx-auto px-4 sm:px-8 py-16 text-center">
        <h1 className="font-display text-4xl font-bold text-[#000000] mb-3">
          Article Not Found
        </h1>
        <p className="text-sm text-[#404040] mb-6">
          This entry could not be found in the archive.
        </p>
        <Link
          href="/"
          className="inline-block px-5 py-2.5 bg-[#3b2416] text-white text-sm font-semibold"
        >
          Return to Homepage
        </Link>
      </div>
    );
  }

  const taxonomyLinks = [
    {
      label: "Theme",
      value: article.theme,
      query: `facet=theme&term=${encodeURIComponent(article.theme)}`,
    },
    {
      label: "Period",
      value: article.period,
      query: `facet=period&term=${encodeURIComponent(article.period)}`,
    },
    {
      label: "People",
      value: article.people,
      query: `facet=people&term=${encodeURIComponent(article.people)}`,
    },
    {
      label: "Places",
      value: article.places,
      query: `facet=places&term=${encodeURIComponent(article.places)}`,
    },
    {
      label: "Things",
      value: article.things,
      query: `facet=things&term=${encodeURIComponent(article.things)}`,
    },
  ];

  return (
    <article className="pb-16">
      <div className="max-w-[1152px] mx-auto px-4 sm:px-8 pt-2">
        <div className="h-40 sm:h-56 w-full overflow-hidden bg-[#3b2416] relative border border-[rgba(0,0,0,0.16)]">
          <img
            src={article.coverImage}
            alt={article.coverCaption || article.title}
            className="w-full h-full object-cover object-center opacity-90"
          />
          {article.status === "draft" && (
            <span className="absolute top-3 right-3 px-3 py-1 bg-[#8a2940] text-white text-xs font-bold uppercase tracking-wider">
              Draft Preview
            </span>
          )}
        </div>
        {article.coverCaption && (
          <p className="text-xs text-[#6c727a] mt-2 italic">{article.coverCaption}</p>
        )}
      </div>

      <div className="max-w-[1152px] mx-auto px-4 sm:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Distraction-Free Reading Column */}
          <div className="lg:col-span-8">
            <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#6c727a] mb-4">
              <Link href="/" className="hover:text-[#3b2416]">
                Home
              </Link>
              <span>/</span>
              <Link
                href={`/?facet=period&term=${encodeURIComponent(article.period)}#archive-results`}
                className="hover:text-[#3b2416]"
              >
                {article.period}
              </Link>
              <span>/</span>
              <Link
                href={`/?facet=places&term=${encodeURIComponent(article.places)}#archive-results`}
                className="text-[#3b2416]"
              >
                {article.places}
              </Link>
            </nav>

            <h1 className="font-display text-3xl sm:text-[2.75rem] lg:text-[3.05rem] font-bold leading-[1.09] text-[#000000] mb-4">
              {article.title}
            </h1>

            {article.subtitle && (
              <p className="font-serif-body text-xl text-[#404040] leading-relaxed mb-5">
                {article.subtitle}
              </p>
            )}

            <div className="w-36 h-[2px] bg-[#3b2416] my-5" />

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#404040] mb-8">
              <span className="font-semibold text-[#000000]">
                {article.author.name || "Fellowship Contributor"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#6c727a]" />
                {formatEditorialDate(article.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#6c727a]" />
                {article.readingTimeMinutes} min read
              </span>
            </div>

            <div className="bg-[#ffffff] border border-[rgba(0,0,0,0.12)] px-6 sm:px-10 py-8 sm:py-10">
              <MarkdownRenderer content={article.content} />

              {article.furtherReading && article.furtherReading.length > 0 && (
                <section className="mt-10 pt-7 border-t border-[rgba(0,0,0,0.16)]">
                  <h2 className="font-display text-2xl font-bold text-[#000000] mb-3 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#3b2416]" />
                    <span>Further Reading &amp; Sources</span>
                  </h2>
                  <ul className="space-y-2.5 text-sm text-[#404040]">
                    {article.furtherReading.map((ref, idx) => (
                      <li key={idx} className="leading-relaxed">
                        <strong className="text-[#000000]">{ref.author}</strong>,{" "}
                        <em>{ref.title}</em> ({ref.source}).
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {/* Chronological Adjacent Links */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
              {previous ? (
                <Link
                  href={getArticleHref(previous.slug)}
                  className="p-4 bg-[#ffffff] border border-[rgba(0,0,0,0.14)] hover:border-[#3b2416] transition-colors"
                >
                  <span className="text-xs uppercase tracking-wider font-bold text-[#6c727a] flex items-center gap-1 mb-1">
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Older Entry
                  </span>
                  <span className="font-display text-lg font-bold text-[#000000] line-clamp-2">
                    {previous.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}

              {next && (
                <Link
                  href={getArticleHref(next.slug)}
                  className="p-4 bg-[#ffffff] border border-[rgba(0,0,0,0.14)] hover:border-[#3b2416] transition-colors sm:text-right"
                >
                  <span className="text-xs uppercase tracking-wider font-bold text-[#6c727a] inline-flex items-center gap-1 mb-1">
                    Newer Entry
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                  <span className="font-display text-lg font-bold text-[#000000] line-clamp-2 block">
                    {next.title}
                  </span>
                </Link>
              )}
            </div>
          </div>

          {/* Right Sidebar: Required Tags (Theme, Period, People, Places, Things) + Dispatch */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-8">
            <div className="bg-[#ffffff] border border-[rgba(0,0,0,0.14)] p-6">
              <h2 className="font-display text-xl font-bold text-[#000000] mb-3 pb-2 border-b border-[rgba(0,0,0,0.12)]">
                Article Tags
              </h2>
              <dl className="space-y-2.5 text-sm">
                {taxonomyLinks.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 py-1 border-b border-[rgba(0,0,0,0.06)] last:border-b-0"
                  >
                    <dt className="text-[#6c727a] font-medium">{item.label}</dt>
                    <dd>
                      <Link
                        href={`/?${item.query}#archive-results`}
                        className="font-semibold text-[#3b2416] hover:underline"
                      >
                        {item.value}
                      </Link>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="bg-[#ffffff] border border-[rgba(0,0,0,0.14)] p-6">
              <p className="text-[0.68rem] uppercase tracking-[0.14em] font-bold text-[#6c727a] mb-1">
                Editorial Desk
              </p>
              <h3 className="font-display text-xl font-bold text-[#000000] mb-2">
                {article.author.name || "Fellowship Contributor"}
              </h3>
              <p className="text-sm text-[#404040] leading-relaxed">
                {article.author.bio ||
                  "Anonymous archival contributor to Century Fellowship Society."}
              </p>
            </div>

            <NewsletterCard />
          </aside>
        </div>
      </div>
    </article>
  );
}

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
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-[#4a515a]">
        Loading article from archive...
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-[760px] mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="font-display text-4xl font-bold text-[#1c2026] mb-3">
          Article Not Found
        </h1>
        <p className="text-sm text-[#4a515a] mb-6">
          This dispatch could not be found in the current archive. It may have been
          removed or renamed in the Admin CMS.
        </p>
        <Link
          href="/"
          className="inline-block px-5 py-2.5 bg-[#3c4489] text-white text-sm font-semibold"
        >
          Return to Homepage
        </Link>
      </div>
    );
  }

  const initials = article.author.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const taxonomyLinks = [
    {
      label: "Century",
      value: article.century,
      query: `century=${encodeURIComponent(article.century)}`,
    },
    {
      label: "Period",
      value: article.period,
      query: `period=${encodeURIComponent(article.period)}`,
    },
    {
      label: "Theme",
      value: article.theme,
      query: `theme=${encodeURIComponent(article.theme)}`,
    },
    {
      label: "Subject",
      value: article.subject,
      query: `subject=${encodeURIComponent(article.subject)}`,
    },
    {
      label: "State / Region",
      value: article.state,
      query: `state=${encodeURIComponent(article.state)}`,
    },
    {
      label: "Collection",
      value: article.collection,
      query: `collection=${encodeURIComponent(article.collection)}`,
    },
    ...(article.monarch && article.monarch !== "Not Applicable"
      ? [
          {
            label: "Monarch",
            value: article.monarch,
            query: `monarch=${encodeURIComponent(article.monarch)}`,
          },
        ]
      : []),
    ...(article.primeMinister && article.primeMinister !== "Not Applicable"
      ? [
          {
            label: "Prime Minister",
            value: article.primeMinister,
            query: `primeMinister=${encodeURIComponent(article.primeMinister)}`,
          },
        ]
      : []),
  ];

  return (
    <article className="pb-16">
      {/* Cropped Horizontal Archival Banner Strip */}
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="h-36 sm:h-52 w-full overflow-hidden bg-[#1e2229] relative border border-[rgba(28,32,38,0.16)]">
          <img
            src={article.coverImage}
            alt={article.coverCaption || article.title}
            className="w-full h-full object-cover object-center opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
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

      {/* Main 68% / 32% Reading Layout */}
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Distraction-Free Reading Column */}
          <div className="lg:col-span-8">
            <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#6c727a] mb-4">
              <Link href="/" className="hover:text-[#3c4489]">
                Home
              </Link>
              <span>/</span>
              <Link
                href={`/?century=${encodeURIComponent(article.century)}#feed`}
                className="hover:text-[#3c4489]"
              >
                {article.century}
              </Link>
              <span>/</span>
              <Link
                href={`/?state=${encodeURIComponent(article.state)}#feed`}
                className="text-[#3c4489]"
              >
                {article.state}
              </Link>
            </nav>

            <h1 className="font-display text-3xl sm:text-[2.75rem] lg:text-[3.1rem] font-bold leading-[1.09] text-[#1c2026] mb-4">
              {article.title}
            </h1>

            {article.subtitle && (
              <p className="font-serif-body text-xl text-[#4a515a] leading-relaxed mb-5">
                {article.subtitle}
              </p>
            )}

            <div className="w-36 h-[2px] bg-[#3c4489] my-5" />

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#4a515a] mb-8">
              <span className="font-semibold text-[#1c2026]">{article.author.name}</span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#6c727a]" />
                {formatEditorialDate(article.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#6c727a]" />
                {article.readingTimeMinutes} min read
              </span>
            </div>

            <div className="bg-[#ffffff] border border-[rgba(28,32,38,0.12)] px-6 sm:px-10 py-8 sm:py-10">
              <MarkdownRenderer content={article.content} />

              {article.furtherReading && article.furtherReading.length > 0 && (
                <section className="mt-10 pt-7 border-t border-[rgba(28,32,38,0.16)]">
                  <h2 className="font-display text-2xl font-bold text-[#1c2026] mb-3 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#3c4489]" />
                    <span>Further Reading &amp; Primary Sources</span>
                  </h2>
                  <ul className="space-y-2.5 text-sm text-[#4a515a]">
                    {article.furtherReading.map((ref, idx) => (
                      <li key={idx} className="leading-relaxed">
                        <strong className="text-[#1c2026]">{ref.author}</strong>,{" "}
                        <em>{ref.title}</em> ({ref.source}).
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {/* Previous / Next Chronological Links */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
              {previous ? (
                <Link
                  href={getArticleHref(previous.slug)}
                  className="p-4 bg-[#ffffff] border border-[rgba(28,32,38,0.14)] hover:border-[#3c4489] transition-colors"
                >
                  <span className="text-xs uppercase tracking-wider font-bold text-[#6c727a] flex items-center gap-1 mb-1">
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Older Dispatch
                  </span>
                  <span className="font-display text-lg font-bold text-[#1c2026] line-clamp-2">
                    {previous.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}

              {next && (
                <Link
                  href={getArticleHref(next.slug)}
                  className="p-4 bg-[#ffffff] border border-[rgba(28,32,38,0.14)] hover:border-[#3c4489] transition-colors sm:text-right"
                >
                  <span className="text-xs uppercase tracking-wider font-bold text-[#6c727a] inline-flex items-center gap-1 mb-1">
                    Newer Dispatch
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                  <span className="font-display text-lg font-bold text-[#1c2026] line-clamp-2 block">
                    {next.title}
                  </span>
                </Link>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-32">
            <div className="bg-[#ffffff] border border-[rgba(28,32,38,0.14)] p-6">
              <div className="flex items-center gap-4 mb-3.5">
                <div className="w-14 h-14 bg-[#3c4489] text-[#b5edf5] font-display text-2xl font-bold flex items-center justify-center shrink-0">
                  {initials}
                </div>
                <div>
                  <p className="text-[0.68rem] uppercase tracking-[0.14em] font-bold text-[#6c727a]">
                    Author
                  </p>
                  <h2 className="font-display text-xl font-bold text-[#1c2026]">
                    {article.author.name}
                  </h2>
                  <p className="text-xs text-[#3c4489] font-medium">
                    {article.author.role}
                  </p>
                </div>
              </div>
              <p className="text-sm text-[#4a515a] leading-relaxed">
                {article.author.bio}
              </p>
            </div>

            <NewsletterCard />

            <div className="bg-[#ffffff] border border-[rgba(28,32,38,0.14)] p-6">
              <h3 className="font-display text-xl font-bold text-[#1c2026] mb-3 pb-2 border-b border-[rgba(28,32,38,0.12)]">
                Read more
              </h3>
              <dl className="space-y-2.5 text-sm">
                {taxonomyLinks.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 py-1 border-b border-[rgba(28,32,38,0.06)] last:border-b-0"
                  >
                    <dt className="text-[#6c727a] font-medium">{item.label}</dt>
                    <dd>
                      <Link
                        href={`/?${item.query}#feed`}
                        className="font-semibold text-[#3c4489] hover:text-[#26523c] hover:underline"
                      >
                        {item.value}
                      </Link>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}

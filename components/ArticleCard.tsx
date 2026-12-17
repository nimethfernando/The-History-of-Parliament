import Link from "next/link";
import { Article } from "@/lib/types";
import { formatEditorialDate } from "@/lib/date-format";
import { getArticleHref } from "@/lib/article-utils";

interface ArticleCardProps {
  article: Article;
}

export function ArticleCard({ article }: ArticleCardProps) {
  const href = getArticleHref(article.slug);
  return (
    <article className="group py-7 first:pt-2 border-b border-[rgba(28,32,38,0.14)] last:border-b-0">
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
        <Link
          href={href}
          className="sm:col-span-5 block overflow-hidden bg-[#eae8dc] aspect-[16/10]"
        >
          <img
            src={article.coverImage}
            alt={article.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        <div className="sm:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#6c727a] mb-2">
              <time dateTime={article.publishedAt}>
                {formatEditorialDate(article.publishedAt)}
              </time>
              <span aria-hidden="true">&bull;</span>
              <span className="text-[#3c4489]">{article.century}</span>
              <span aria-hidden="true">&bull;</span>
              <span>{article.state}</span>
              {article.featured && (
                <>
                  <span aria-hidden="true">&bull;</span>
                  <span className="text-[#8a2940]">Featured</span>
                </>
              )}
            </div>

            <h3 className="font-display text-[1.65rem] sm:text-[1.85rem] font-bold leading-[1.16] text-[#1c2026] group-hover:text-[#3c4489] transition-colors mb-2">
              <Link href={href}>{article.title}</Link>
            </h3>

            <p className="text-[0.95rem] text-[#4a515a] leading-relaxed line-clamp-3 mb-3.5">
              {article.excerpt}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#4a515a]">
              <span className="px-2 py-0.5 bg-[#ffffff] border border-[rgba(28,32,38,0.14)] font-medium">
                {article.period}
              </span>
              <span className="px-2 py-0.5 bg-[#ffffff] border border-[rgba(28,32,38,0.14)] font-medium">
                {article.subject}
              </span>
              <span className="px-2 py-0.5 bg-[#ffffff] border border-[rgba(28,32,38,0.14)] font-medium">
                {article.theme}
              </span>
            </div>

            <Link
              href={href}
              className="inline-flex items-center px-3.5 py-1.5 bg-[#26523c] hover:bg-[#1c2026] text-white text-xs font-semibold tracking-wide transition-colors"
            >
              Continue reading &raquo;
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

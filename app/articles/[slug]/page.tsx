import { notFound } from "next/navigation";
import { ArticleDetailClient } from "@/components/ArticleDetailClient";
import { SEED_ARTICLES } from "@/lib/seed-data";
import { getAdjacentFromList, sortArticlesDescending } from "@/lib/article-utils";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SEED_ARTICLES.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = SEED_ARTICLES.find((a) => a.slug === slug);
  if (!article) return { title: "Article" };
  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const sorted = sortArticlesDescending(SEED_ARTICLES);
  const article = sorted.find((a) => a.slug === slug);
  if (!article) {
    notFound();
  }

  const { previous, next } = getAdjacentFromList(sorted, slug);

  return (
    <ArticleDetailClient
      slug={slug}
      initialArticle={article}
      initialPrevious={previous}
      initialNext={next}
    />
  );
}

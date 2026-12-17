import { SEED_ARTICLES } from "./seed-data";
import {
  Article,
  ArticleFilterQuery,
  CENTURIES,
  FacetCount,
  PERIODS,
  Subscriber,
  TaxonomySummary,
} from "./types";

export const PREBUILT_SLUGS = new Set(SEED_ARTICLES.map((a) => a.slug));

export function getArticleHref(slug: string): string {
  if (PREBUILT_SLUGS.has(slug)) {
    return `/articles/${slug}/`;
  }
  return `/articles/view/?slug=${encodeURIComponent(slug)}`;
}

export function sortArticlesDescending(articles: Article[]): Article[] {
  return [...articles].sort((a, b) => {
    const dateCompare = b.publishedAt.localeCompare(a.publishedAt);
    if (dateCompare !== 0) return dateCompare;
    return b.id.localeCompare(a.id);
  });
}

export function filterArticlesList(
  articles: Article[],
  filters: ArticleFilterQuery
): Article[] {
  let items = sortArticlesDescending(articles);

  if (filters.status && filters.status !== "all") {
    items = items.filter((a) => a.status === filters.status);
  } else if (!filters.status) {
    items = items.filter((a) => a.status === "published");
  }

  if (filters.featured !== undefined) {
    items = items.filter((a) => a.featured === filters.featured);
  }

  const normalize = (value?: string) => (value ? value.trim().toLowerCase() : "");

  if (filters.century && normalize(filters.century) !== "all") {
    const target = normalize(filters.century);
    items = items.filter((a) => normalize(a.century) === target);
  }
  if (filters.subject && normalize(filters.subject) !== "all") {
    const target = normalize(filters.subject);
    items = items.filter((a) => normalize(a.subject) === target);
  }
  if (filters.state && normalize(filters.state) !== "all") {
    const target = normalize(filters.state);
    items = items.filter((a) => normalize(a.state) === target);
  }
  if (filters.theme && normalize(filters.theme) !== "all") {
    const target = normalize(filters.theme);
    items = items.filter((a) => normalize(a.theme) === target);
  }
  if (filters.period && normalize(filters.period) !== "all") {
    const target = normalize(filters.period);
    items = items.filter((a) => normalize(a.period) === target);
  }
  if (filters.primeMinister && normalize(filters.primeMinister) !== "all") {
    const target = normalize(filters.primeMinister);
    items = items.filter((a) => normalize(a.primeMinister) === target);
  }
  if (filters.monarch && normalize(filters.monarch) !== "all") {
    const target = normalize(filters.monarch);
    items = items.filter((a) => normalize(a.monarch) === target);
  }
  if (filters.collection && normalize(filters.collection) !== "all") {
    const target = normalize(filters.collection);
    items = items.filter((a) => normalize(a.collection) === target);
  }

  if (filters.q && filters.q.trim()) {
    const q = filters.q.trim().toLowerCase();
    items = items.filter((a) =>
      [
        a.title,
        a.subtitle,
        a.excerpt,
        a.content,
        a.author.name,
        a.subject,
        a.state,
        a.theme,
        a.period,
        a.primeMinister,
        a.monarch,
        a.collection,
        a.century,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }

  return items;
}

function buildFacetCounts(values: string[], preferredOrder?: string[]): FacetCount[] {
  const counts = new Map<string, number>();
  for (const val of values) {
    const cleaned = val?.trim();
    if (!cleaned || cleaned === "Not Applicable") continue;
    counts.set(cleaned, (counts.get(cleaned) ?? 0) + 1);
  }

  const entries: FacetCount[] = [];
  if (preferredOrder) {
    for (const label of preferredOrder) {
      entries.push({ label, count: counts.get(label) ?? 0 });
      counts.delete(label);
    }
  }

  const remaining = Array.from(counts.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([label, count]) => ({ label, count }));

  return [...entries, ...remaining];
}

export function computeTaxonomySummary(articles: Article[]): TaxonomySummary {
  const published = articles.filter((a) => a.status === "published");
  const drafts = articles.filter((a) => a.status === "draft");

  return {
    totalPublished: published.length,
    totalDrafts: drafts.length,
    centuries: buildFacetCounts(
      published.map((a) => a.century),
      CENTURIES
    ),
    subjects: buildFacetCounts(published.map((a) => a.subject)),
    states: buildFacetCounts(published.map((a) => a.state)),
    themes: buildFacetCounts(published.map((a) => a.theme)),
    periods: buildFacetCounts(
      published.map((a) => a.period),
      PERIODS
    ),
    primeMinisters: buildFacetCounts(published.map((a) => a.primeMinister)),
    monarchs: buildFacetCounts(published.map((a) => a.monarch)),
    collections: buildFacetCounts(published.map((a) => a.collection)),
  };
}

export function getAdjacentFromList(
  articles: Article[],
  slug: string
): { previous: Article | null; next: Article | null } {
  const published = sortArticlesDescending(articles.filter((a) => a.status === "published"));
  const index = published.findIndex((a) => a.slug === slug);
  if (index === -1) return { previous: null, next: null };
  return {
    next: index > 0 ? published[index - 1] : null,
    previous: index < published.length - 1 ? published[index + 1] : null,
  };
}

async function parseJsonIfValid<T>(res: Response): Promise<T | null> {
  if (!res.ok) return null;
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) return null;
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchLiveArticles(): Promise<Article[] | null> {
  try {
    const res = await fetch("/api/articles.php?status=all&limit=100", {
      cache: "no-store",
    });
    const data = await parseJsonIfValid<{ items?: Article[] }>(res);
    if (data && Array.isArray(data.items)) {
      return sortArticlesDescending(data.items);
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchLiveArticleBySlug(
  slug: string
): Promise<{ article: Article; previous: Article | null; next: Article | null } | null> {
  try {
    const res = await fetch(
      `/api/articles.php?slug=${encodeURIComponent(slug)}`,
      { cache: "no-store" }
    );
    const data = await parseJsonIfValid<{
      article?: Article;
      previous?: Article | null;
      next?: Article | null;
    }>(res);
    if (data && data.article) {
      return {
        article: data.article,
        previous: data.previous ?? null,
        next: data.next ?? null,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchLiveMeta(): Promise<TaxonomySummary | null> {
  try {
    const res = await fetch("/api/meta.php", { cache: "no-store" });
    return await parseJsonIfValid<TaxonomySummary>(res);
  } catch {
    return null;
  }
}

export async function fetchLiveSubscribers(): Promise<Subscriber[] | null> {
  try {
    const res = await fetch("/api/subscribers.php", { cache: "no-store" });
    const data = await parseJsonIfValid<{ subscribers?: Subscriber[] }>(res);
    return data && Array.isArray(data.subscribers) ? data.subscribers : null;
  } catch {
    return null;
  }
}

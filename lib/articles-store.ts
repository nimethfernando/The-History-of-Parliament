import { promises as fs } from "fs";
import path from "path";
import { SEED_ARTICLES } from "./seed-data";
import {
  Article,
  ArticleFilterQuery,
  ArticleInput,
  CENTURIES,
  FacetCount,
  PERIODS,
  Subscriber,
  TaxonomySummary,
} from "./types";

const DEFAULT_DATA_DIR = path.join(process.cwd(), "data");

function resolveDataDir(customDir?: string): string {
  return customDir || process.env.HOP_DATA_DIR || DEFAULT_DATA_DIR;
}

function articlesFilePath(customDir?: string): string {
  return path.join(resolveDataDir(customDir), "articles.json");
}

function subscribersFilePath(customDir?: string): string {
  return path.join(resolveDataDir(customDir), "subscribers.json");
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function estimateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

async function atomicWriteJson(filePath: string, data: unknown): Promise<void> {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tempPath, filePath);
}

async function ensureArticlesStore(customDir?: string): Promise<Article[]> {
  const filePath = articlesFilePath(customDir);
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as Article[];
    }
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== "ENOENT") {
      throw err;
    }
  }

  await atomicWriteJson(filePath, SEED_ARTICLES);
  return [...SEED_ARTICLES];
}

export function sortArticlesDescending(articles: Article[]): Article[] {
  return [...articles].sort((a, b) => {
    const dateCompare = b.publishedAt.localeCompare(a.publishedAt);
    if (dateCompare !== 0) return dateCompare;
    return b.id.localeCompare(a.id);
  });
}

export async function getAllArticles(
  options: { includeDrafts?: boolean; dataDir?: string } = {}
): Promise<Article[]> {
  const { includeDrafts = false, dataDir } = options;
  const all = await ensureArticlesStore(dataDir);
  const filtered = includeDrafts ? all : all.filter((a) => a.status === "published");
  return sortArticlesDescending(filtered);
}

export async function queryArticles(
  filters: ArticleFilterQuery,
  dataDir?: string
): Promise<{
  items: Article[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  const includeDrafts = filters.status === "draft" || filters.status === "all";
  let items = await getAllArticles({ includeDrafts, dataDir });

  if (filters.status && filters.status !== "all") {
    items = items.filter((a) => a.status === filters.status);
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

  const total = items.length;
  const limit = Math.max(1, Math.min(50, filters.limit ?? 20));
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.max(1, Math.min(totalPages, filters.page ?? 1));
  const offset = (page - 1) * limit;

  return {
    items: items.slice(offset, offset + limit),
    total,
    page,
    limit,
    totalPages,
  };
}

export async function getArticleBySlug(
  slug: string,
  options: { includeDrafts?: boolean; dataDir?: string } = {}
): Promise<Article | null> {
  const articles = await getAllArticles({
    includeDrafts: options.includeDrafts ?? true,
    dataDir: options.dataDir,
  });
  return articles.find((a) => a.slug === slug) ?? null;
}

export async function getAdjacentArticles(
  slug: string,
  dataDir?: string
): Promise<{ previous: Article | null; next: Article | null }> {
  const published = await getAllArticles({ includeDrafts: false, dataDir });
  const index = published.findIndex((a) => a.slug === slug);
  if (index === -1) return { previous: null, next: null };
  return {
    next: index > 0 ? published[index - 1] : null,
    previous: index < published.length - 1 ? published[index + 1] : null,
  };
}

export async function createArticle(
  input: ArticleInput,
  dataDir?: string
): Promise<Article> {
  const articles = await ensureArticlesStore(dataDir);
  const baseSlug = slugify(input.slug || input.title) || `article-${Date.now()}`;
  let uniqueSlug = baseSlug;
  let counter = 2;
  while (articles.some((a) => a.slug === uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  const today = new Date().toISOString().slice(0, 10);
  const newArticle: Article = {
    id: `art-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    slug: uniqueSlug,
    title: input.title.trim(),
    subtitle: input.subtitle?.trim() || "",
    excerpt: input.excerpt.trim(),
    content: input.content.trim(),
    author: {
      name: input.author?.name?.trim() || "Editorial Desk",
      role: input.author?.role?.trim() || "Contributing Historian",
      bio:
        input.author?.bio?.trim() ||
        "Contributor to The History of Parliament editorial and public-history research hub.",
    },
    publishedAt: input.publishedAt || today,
    readingTimeMinutes: estimateReadingTime(input.content),
    coverImage: input.coverImage?.trim() || "/images/hero-parliament-hall.jpg",
    coverCaption: input.coverCaption?.trim() || undefined,
    featured: Boolean(input.featured),
    featuredRank: input.featured ? input.featuredRank ?? 2 : undefined,
    status: input.status ?? "published",
    century: input.century,
    subject: input.subject.trim(),
    state: input.state.trim() || "United Kingdom",
    theme: input.theme.trim(),
    period: input.period,
    primeMinister: input.primeMinister?.trim() || "Not Applicable",
    monarch: input.monarch?.trim() || "Not Applicable",
    collection: input.collection.trim(),
    furtherReading: input.furtherReading,
    isSampleSeed: false,
  };

  const next = sortArticlesDescending([newArticle, ...articles]);
  await atomicWriteJson(articlesFilePath(dataDir), next);
  return newArticle;
}

export async function updateArticle(
  slug: string,
  patch: Partial<ArticleInput>,
  dataDir?: string
): Promise<Article | null> {
  const articles = await ensureArticlesStore(dataDir);
  const idx = articles.findIndex((a) => a.slug === slug);
  if (idx === -1) return null;

  const existing = articles[idx];
  const nextContent = patch.content !== undefined ? patch.content.trim() : existing.content;
  const updated: Article = {
    ...existing,
    title: patch.title !== undefined ? patch.title.trim() : existing.title,
    subtitle: patch.subtitle !== undefined ? patch.subtitle.trim() : existing.subtitle,
    excerpt: patch.excerpt !== undefined ? patch.excerpt.trim() : existing.excerpt,
    content: nextContent,
    readingTimeMinutes: estimateReadingTime(nextContent),
    author: patch.author
      ? {
          name: patch.author.name?.trim() ?? existing.author.name,
          role: patch.author.role?.trim() ?? existing.author.role,
          bio: patch.author.bio?.trim() ?? existing.author.bio,
        }
      : existing.author,
    publishedAt: patch.publishedAt ?? existing.publishedAt,
    coverImage: patch.coverImage !== undefined ? patch.coverImage.trim() : existing.coverImage,
    coverCaption:
      patch.coverCaption !== undefined ? patch.coverCaption.trim() : existing.coverCaption,
    featured: patch.featured !== undefined ? patch.featured : existing.featured,
    featuredRank: patch.featuredRank !== undefined ? patch.featuredRank : existing.featuredRank,
    status: patch.status ?? existing.status,
    century: patch.century ?? existing.century,
    subject: patch.subject !== undefined ? patch.subject.trim() : existing.subject,
    state: patch.state !== undefined ? patch.state.trim() : existing.state,
    theme: patch.theme !== undefined ? patch.theme.trim() : existing.theme,
    period: patch.period ?? existing.period,
    primeMinister:
      patch.primeMinister !== undefined ? patch.primeMinister.trim() : existing.primeMinister,
    monarch: patch.monarch !== undefined ? patch.monarch.trim() : existing.monarch,
    collection: patch.collection !== undefined ? patch.collection.trim() : existing.collection,
    furtherReading: patch.furtherReading ?? existing.furtherReading,
    isSampleSeed: false,
  };

  const next = [...articles];
  next[idx] = updated;
  await atomicWriteJson(articlesFilePath(dataDir), sortArticlesDescending(next));
  return updated;
}

export async function deleteArticle(slug: string, dataDir?: string): Promise<boolean> {
  const articles = await ensureArticlesStore(dataDir);
  const filtered = articles.filter((a) => a.slug !== slug);
  if (filtered.length === articles.length) return false;
  await atomicWriteJson(articlesFilePath(dataDir), filtered);
  return true;
}

export async function batchImportArticles(
  inputs: ArticleInput[],
  dataDir?: string
): Promise<{ created: number; updated: number; articles: Article[] }> {
  let created = 0;
  let updated = 0;
  const results: Article[] = [];

  for (const item of inputs) {
    const candidateSlug = slugify(item.slug || item.title);
    const existing = candidateSlug
      ? await getArticleBySlug(candidateSlug, { includeDrafts: true, dataDir })
      : null;

    if (existing) {
      const res = await updateArticle(existing.slug, item, dataDir);
      if (res) {
        updated += 1;
        results.push(res);
      }
    } else {
      const res = await createArticle(item, dataDir);
      created += 1;
      results.push(res);
    }
  }

  return { created, updated, articles: results };
}

export async function resetToSeedArticles(dataDir?: string): Promise<Article[]> {
  const sorted = sortArticlesDescending(SEED_ARTICLES);
  await atomicWriteJson(articlesFilePath(dataDir), sorted);
  return sorted;
}

export async function clearAllArticles(dataDir?: string): Promise<void> {
  await atomicWriteJson(articlesFilePath(dataDir), []);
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

export async function getTaxonomySummary(dataDir?: string): Promise<TaxonomySummary> {
  const all = await getAllArticles({ includeDrafts: true, dataDir });
  const published = all.filter((a) => a.status === "published");
  const drafts = all.filter((a) => a.status === "draft");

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

export async function getSubscribers(dataDir?: string): Promise<Subscriber[]> {
  const filePath = subscribersFilePath(dataDir);
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as Subscriber[];
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== "ENOENT") throw err;
  }
  return [];
}

export async function addSubscriber(
  email: string,
  name?: string,
  dataDir?: string
): Promise<{ subscriber: Subscriber; alreadySubscribed: boolean }> {
  const list = await getSubscribers(dataDir);
  const normalized = email.trim().toLowerCase();
  const existing = list.find((s) => s.email.toLowerCase() === normalized);
  if (existing) {
    return { subscriber: existing, alreadySubscribed: true };
  }

  const subscriber: Subscriber = {
    id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    email: normalized,
    name: name?.trim() || undefined,
    subscribedAt: new Date().toISOString(),
  };

  await atomicWriteJson(subscribersFilePath(dataDir), [subscriber, ...list]);
  return { subscriber, alreadySubscribed: false };
}

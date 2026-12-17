"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  FileUp,
  Pencil,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import {
  APPALACHIAN_AND_REGIONAL_STATES,
  Article,
  ArticleStatus,
  CENTURIES,
  COLLECTIONS,
  CenturyOption,
  GALLERY_IMAGES,
  PERIODS,
  PeriodOption,
  SUBJECTS,
  Subscriber,
  THEMES,
} from "@/lib/types";
import { formatEditorialDate } from "@/lib/date-format";
import {
  fetchLiveArticles,
  fetchLiveSubscribers,
  getArticleHref,
} from "@/lib/article-utils";
import { MarkdownRenderer } from "./MarkdownRenderer";

interface AdminCmsClientProps {
  initialArticles: Article[];
  initialSubscribers: Subscriber[];
}

interface EditorFormState {
  editingSlug: string | null;
  title: string;
  subtitle: string;
  excerpt: string;
  content: string;
  authorName: string;
  authorRole: string;
  authorBio: string;
  publishedAt: string;
  coverImage: string;
  coverCaption: string;
  featured: boolean;
  featuredRank: number;
  status: ArticleStatus;
  century: CenturyOption;
  subject: string;
  state: string;
  theme: string;
  period: PeriodOption;
  primeMinister: string;
  monarch: string;
  collection: string;
}

function createEmptyForm(): EditorFormState {
  return {
    editingSlug: null,
    title: "",
    subtitle: "",
    excerpt: "",
    content:
      "Begin your historical dispatch here.\n\n## Archival Context\n\nAdd primary-source context, quotations, and narrative analysis.\n\n> \"Insert a notable historical quotation or contemporary testimony here.\"\n\n- Key takeaway or archival citation",
    authorName: "Editorial Desk",
    authorRole: "Contributing Historian",
    authorBio: "Contributor to The History of Parliament editorial and public-history archive.",
    publishedAt: new Date().toISOString().slice(0, 10),
    coverImage: GALLERY_IMAGES[0].path,
    coverCaption: "",
    featured: false,
    featuredRank: 2,
    status: "published",
    century: "1700s",
    subject: "Political History",
    state: "Virginia",
    theme: "Elections & Franchise",
    period: "Georgian",
    primeMinister: "Not Applicable",
    monarch: "George III",
    collection: "Understanding Parliament",
  };
}

const SAMPLE_BATCH_TEMPLATE = JSON.stringify(
  [
    {
      title: "Petitioning the Assembly in 1774 Williamsburg",
      subtitle: "How county freeholders drafted instructions for their burgesses.",
      excerpt:
        "A close look at surviving petition rolls from Virginia county courts in the spring of 1774.",
      content:
        "Across tidewater and piedmont counties, freeholders gathered on court days to approve written instructions.\n\n## County Resolutions\n\nClerks preserved each signature column beside the parish vestry rolls.",
      author: {
        name: "Dr. Julian Hawthorne",
        role: "Early American Fellow",
        bio: "Historian of colonial legislatures and provincial print culture.",
      },
      publishedAt: "2026-12-15",
      coverImage: "/images/facet-period.jpg",
      featured: false,
      status: "published",
      century: "1700s",
      subject: "Constitutional",
      state: "Virginia",
      theme: "Elections & Franchise",
      period: "Georgian",
      primeMinister: "Lord North",
      monarch: "George III",
      collection: "Transatlantic Assemblies",
    },
  ],
  null,
  2
);

export function AdminCmsClient({
  initialArticles,
  initialSubscribers,
}: AdminCmsClientProps) {
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [subscribers, setSubscribers] = useState<Subscriber[]>(initialSubscribers);
  const [activeTab, setActiveTab] = useState<"articles" | "compose" | "batch" | "subscribers">(
    "articles"
  );
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [searchFilter, setSearchFilter] = useState("");
  const [form, setForm] = useState<EditorFormState>(createEmptyForm);
  const [previewMode, setPreviewMode] = useState(false);
  const [batchJson, setBatchJson] = useState(SAMPLE_BATCH_TEMPLATE);
  const [busy, setBusy] = useState(false);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  useEffect(() => {
    let active = true;
    fetchLiveArticles().then((live) => {
      if (active && live !== null) {
        setArticles(live);
      }
    });
    fetchLiveSubscribers().then((subs) => {
      if (active && subs !== null) {
        setSubscribers(subs);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function refreshArticles() {
    const live = await fetchLiveArticles();
    if (live !== null) {
      setArticles(live);
    }
  }

  async function callPhpApi<T>(url: string, body: unknown): Promise<{ ok: boolean; data: T | null; error?: string }> {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return {
        ok: false,
        data: null,
        error: "PHP backend not active here (works live on Hostinger PHP 8.3 hosting).",
      };
    }
    const data = await res.json();
    if (!res.ok) {
      return {
        ok: false,
        data,
        error: data.details?.join(" ") || data.error || "Request failed.",
      };
    }
    return { ok: true, data };
  }

  function showNotice(type: "success" | "error", text: string) {
    setToast({ type, text });
  }

  function openNewComposer() {
    setForm(createEmptyForm());
    setPreviewMode(false);
    setActiveTab("compose");
  }

  function openEditComposer(article: Article) {
    setForm({
      editingSlug: article.slug,
      title: article.title,
      subtitle: article.subtitle,
      excerpt: article.excerpt,
      content: article.content,
      authorName: article.author.name,
      authorRole: article.author.role,
      authorBio: article.author.bio,
      publishedAt: article.publishedAt,
      coverImage: article.coverImage,
      coverCaption: article.coverCaption || "",
      featured: article.featured,
      featuredRank: article.featuredRank ?? 2,
      status: article.status,
      century: article.century,
      subject: article.subject,
      state: article.state,
      theme: article.theme,
      period: article.period,
      primeMinister: article.primeMinister,
      monarch: article.monarch,
      collection: article.collection,
    });
    setPreviewMode(false);
    setActiveTab("compose");
  }

  async function handleSaveArticle(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setToast(null);

    const payload = {
      title: form.title,
      subtitle: form.subtitle,
      excerpt: form.excerpt,
      content: form.content,
      author: {
        name: form.authorName,
        role: form.authorRole,
        bio: form.authorBio,
      },
      publishedAt: form.publishedAt,
      coverImage: form.coverImage,
      coverCaption: form.coverCaption || undefined,
      featured: form.featured,
      featuredRank: form.featured ? Number(form.featuredRank) : undefined,
      status: form.status,
      century: form.century,
      subject: form.subject,
      state: form.state,
      theme: form.theme,
      period: form.period,
      primeMinister: form.primeMinister,
      monarch: form.monarch,
      collection: form.collection,
    };

    try {
      const endpoint = form.editingSlug
        ? `/api/articles.php?_method=PATCH&slug=${encodeURIComponent(form.editingSlug)}`
        : "/api/articles.php";

      const result = await callPhpApi<{ article: Article }>(endpoint, payload);
      if (!result.ok || !result.data) {
        showNotice("error", result.error || "Could not save article.");
        return;
      }

      await refreshArticles();
      showNotice(
        "success",
        form.editingSlug
          ? `Updated "${result.data.article.title}"`
          : `Published "${result.data.article.title}"`
      );
      setActiveTab("articles");
    } catch {
      showNotice("error", "Network error while saving article.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleFeatured(article: Article) {
    setBusy(true);
    try {
      const result = await callPhpApi<{ article: Article }>(
        `/api/articles.php?_method=PATCH&slug=${encodeURIComponent(article.slug)}`,
        {
          featured: !article.featured,
          featuredRank: !article.featured ? 2 : null,
        }
      );
      if (result.ok) {
        await refreshArticles();
        showNotice(
          "success",
          !article.featured
            ? `Marked "${article.title}" as Featured.`
            : `Removed "${article.title}" from Featured.`
        );
      } else {
        showNotice("error", result.error || "Could not update feature flag.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function toggleStatus(article: Article) {
    setBusy(true);
    const nextStatus: ArticleStatus =
      article.status === "published" ? "draft" : "published";
    try {
      const result = await callPhpApi<{ article: Article }>(
        `/api/articles.php?_method=PATCH&slug=${encodeURIComponent(article.slug)}`,
        { status: nextStatus }
      );
      if (result.ok) {
        await refreshArticles();
        showNotice("success", `Article status changed to ${nextStatus}.`);
      } else {
        showNotice("error", result.error || "Could not change status.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(article: Article) {
    setBusy(true);
    try {
      const result = await callPhpApi<{ deleted: boolean }>(
        `/api/articles.php?_method=DELETE&slug=${encodeURIComponent(article.slug)}`,
        {}
      );
      if (result.ok) {
        setConfirmDeleteSlug(null);
        await refreshArticles();
        showNotice("success", `Deleted "${article.title}".`);
      } else {
        showNotice("error", result.error || "Could not delete article.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleBatchAction(action: "import" | "reset-seed" | "clear") {
    setBusy(true);
    setToast(null);
    try {
      let body: unknown = { action };
      if (action === "import") {
        let parsed: unknown;
        try {
          parsed = JSON.parse(batchJson);
        } catch {
          showNotice("error", "Batch JSON is invalid syntax. Check commas and quotes.");
          setBusy(false);
          return;
        }
        if (!Array.isArray(parsed)) {
          showNotice("error", "Batch JSON must be an array of article objects.");
          setBusy(false);
          return;
        }
        body = { action: "import", articles: parsed };
      }

      const result = await callPhpApi<{
        created?: number;
        updated?: number;
        count?: number;
      }>("/api/batch.php", body);

      if (!result.ok || !result.data) {
        showNotice("error", result.error || "Batch action failed.");
        return;
      }

      setConfirmClearAll(false);
      await refreshArticles();
      if (action === "import") {
        showNotice(
          "success",
          `Batch imported: ${result.data.created ?? 0} created, ${result.data.updated ?? 0} updated.`
        );
        setActiveTab("articles");
      } else if (action === "reset-seed") {
        showNotice("success", `Restored ${result.data.count ?? 0} starter sample articles.`);
      } else {
        showNotice("success", "Archive cleared to empty state.");
      }
    } finally {
      setBusy(false);
    }
  }

  const publishedCount = articles.filter((a) => a.status === "published").length;
  const draftCount = articles.filter((a) => a.status === "draft").length;
  const featuredCount = articles.filter((a) => a.featured).length;

  const visibleArticles = articles.filter((a) => {
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase();
      return (
        a.title.toLowerCase().includes(q) ||
        a.state.toLowerCase().includes(q) ||
        a.century.toLowerCase().includes(q) ||
        a.theme.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[rgba(28,32,38,0.16)] mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] font-bold text-[#3c4489] mb-1">
            Node.js Editorial CMS
          </p>
          <h1 className="font-display text-4xl font-bold text-[#1c2026]">
            Editorial Studio &amp; Archive Manager
          </h1>
          <p className="text-sm text-[#4a515a] mt-1">
            Publish posts, toggle Featured stories, assign Century / Subject / State &amp;
            Explore tags, or import an article batch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openNewComposer}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#3c4489] hover:bg-[#2c336b] text-white text-sm font-semibold cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Article</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[rgba(28,32,38,0.22)] bg-[#ffffff] hover:border-[#3c4489] text-sm font-semibold"
          >
            <Eye className="w-4 h-4" />
            <span>View Live Site</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-7">
        <div className="bg-[#ffffff] border border-[rgba(28,32,38,0.14)] p-4">
          <p className="text-xs uppercase tracking-wider font-bold text-[#6c727a]">
            Published
          </p>
          <p className="font-display text-3xl font-bold text-[#1c2026] mt-1">
            {publishedCount}
          </p>
        </div>
        <div className="bg-[#ffffff] border border-[rgba(28,32,38,0.14)] p-4">
          <p className="text-xs uppercase tracking-wider font-bold text-[#6c727a]">
            Drafts
          </p>
          <p className="font-display text-3xl font-bold text-[#1c2026] mt-1">
            {draftCount}
          </p>
        </div>
        <div className="bg-[#ffffff] border border-[rgba(28,32,38,0.14)] p-4">
          <p className="text-xs uppercase tracking-wider font-bold text-[#6c727a]">
            Featured in Hero
          </p>
          <p className="font-display text-3xl font-bold text-[#8a2940] mt-1">
            {featuredCount}
          </p>
        </div>
        <div className="bg-[#ffffff] border border-[rgba(28,32,38,0.14)] p-4">
          <p className="text-xs uppercase tracking-wider font-bold text-[#6c727a]">
            Subscribers
          </p>
          <p className="font-display text-3xl font-bold text-[#26523c] mt-1">
            {subscribers.length}
          </p>
        </div>
      </div>

      {/* Feedback Banner */}
      {toast && (
        <div
          className={`mb-6 px-4 py-3 border text-sm font-medium flex items-center justify-between ${
            toast.type === "success"
              ? "bg-[#eef6f1] border-[#26523c] text-[#26523c]"
              : "bg-[#fdf1f3] border-[#8a2940] text-[#8a2940]"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {toast.text}
          </span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-xs underline cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap border-b border-[rgba(28,32,38,0.16)] mb-6 gap-1">
        {[
          { id: "articles", label: `All Articles (${articles.length})` },
          {
            id: "compose",
            label: form.editingSlug ? "Edit Article" : "Compose Article",
          },
          { id: "batch", label: "Batch Import & Seed Controls" },
          { id: "subscribers", label: `Subscribers (${subscribers.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? "border-[#3c4489] text-[#3c4489] bg-[#ffffff]"
                : "border-transparent text-[#4a515a] hover:text-[#1c2026]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: ARTICLES TABLE */}
      {activeTab === "articles" && (
        <div className="bg-[#ffffff] border border-[rgba(28,32,38,0.14)]">
          <div className="p-4 border-b border-[rgba(28,32,38,0.12)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(["all", "published", "draft"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 text-xs uppercase tracking-wider font-bold border cursor-pointer ${
                    statusFilter === status
                      ? "bg-[#3c4489] text-white border-[#3c4489]"
                      : "bg-[#f5f5eb] text-[#4a515a] border-[rgba(28,32,38,0.14)]"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter table by title, state, century..."
              className="w-full sm:w-72 h-9 px-3 bg-[#f5f5eb] border border-[rgba(28,32,38,0.18)] text-sm"
            />
          </div>

          {visibleArticles.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#4a515a]">
              <p className="mb-4">No articles in this view.</p>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={openNewComposer}
                  className="px-4 py-2 bg-[#3c4489] text-white font-semibold cursor-pointer"
                >
                  Compose New Article
                </button>
                <button
                  type="button"
                  onClick={() => handleBatchAction("reset-seed")}
                  className="px-4 py-2 border border-[rgba(28,32,38,0.2)] font-semibold cursor-pointer"
                >
                  Load Starter Samples
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#faf8f2] border-b border-[rgba(28,32,38,0.14)] text-xs uppercase tracking-wider text-[#6c727a]">
                    <th className="py-3 px-4">Article</th>
                    <th className="py-3 px-4">Era &amp; State</th>
                    <th className="py-3 px-4">Explore Facets</th>
                    <th className="py-3 px-4">Featured</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleArticles.map((art) => (
                    <tr
                      key={art.id}
                      className="border-b border-[rgba(28,32,38,0.1)] hover:bg-[#faf8f2]"
                    >
                      <td className="py-3.5 px-4 max-w-sm">
                        <Link
                          href={getArticleHref(art.slug)}
                          className="font-display text-lg font-bold text-[#1c2026] hover:text-[#3c4489] leading-snug block"
                        >
                          {art.title}
                        </Link>
                        <span className="text-xs text-[#6c727a]">
                          {art.author.name} &bull; {formatEditorialDate(art.publishedAt)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <span className="font-semibold text-[#3c4489] block">
                          {art.century} &bull; {art.period}
                        </span>
                        <span className="text-[#4a515a]">
                          {art.state} &bull; {art.subject}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#4a515a]">
                        <div>
                          <strong>Theme:</strong> {art.theme}
                        </div>
                        <div>
                          <strong>Collection:</strong> {art.collection}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => toggleFeatured(art)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold border cursor-pointer ${
                            art.featured
                              ? "bg-[#8a2940] text-white border-[#8a2940]"
                              : "bg-[#f5f5eb] text-[#4a515a] border-[rgba(28,32,38,0.18)]"
                          }`}
                        >
                          <Star className="w-3.5 h-3.5" />
                          {art.featured ? "Featured" : "Standard"}
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => toggleStatus(art)}
                          className={`px-2.5 py-1 text-xs font-semibold border cursor-pointer ${
                            art.status === "published"
                              ? "bg-[#eef6f1] text-[#26523c] border-[#26523c]/40"
                              : "bg-[#f5f5eb] text-[#6c727a] border-[rgba(28,32,38,0.2)]"
                          }`}
                        >
                          {art.status === "published" ? "Published" : "Draft"}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditComposer(art)}
                            className="p-1.5 border border-[rgba(28,32,38,0.2)] hover:border-[#3c4489] text-[#1c2026] cursor-pointer"
                            title="Edit article"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <Link
                            href={getArticleHref(art.slug)}
                            className="p-1.5 border border-[rgba(28,32,38,0.2)] hover:border-[#26523c] text-[#1c2026]"
                            title="View article"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                          {confirmDeleteSlug === art.slug ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDelete(art)}
                                className="px-2 py-1 bg-[#8a2940] text-white text-xs font-semibold cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteSlug(null)}
                                className="px-2 py-1 border border-[rgba(28,32,38,0.2)] text-xs cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => setConfirmDeleteSlug(art.slug)}
                              className="p-1.5 border border-[rgba(28,32,38,0.2)] hover:border-[#8a2940] text-[#8a2940] cursor-pointer"
                              title="Delete article"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: RAPID ARTICLE COMPOSER */}
      {activeTab === "compose" && (
        <form
          onSubmit={handleSaveArticle}
          className="bg-[#ffffff] border border-[rgba(28,32,38,0.14)] p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[rgba(28,32,38,0.12)]">
            <h2 className="font-display text-2xl font-bold text-[#1c2026]">
              {form.editingSlug ? `Editing: ${form.title}` : "Publish New Article"}
            </h2>
            <button
              type="button"
              onClick={() => setPreviewMode(!previewMode)}
              className="px-3.5 py-1.5 border border-[rgba(28,32,38,0.22)] text-xs font-semibold hover:border-[#3c4489] cursor-pointer"
            >
              {previewMode ? "Back to Editor" : "Preview Typography"}
            </button>
          </div>

          {previewMode ? (
            <div className="max-w-3xl mx-auto py-4">
              <p className="text-xs uppercase tracking-wider font-bold text-[#3c4489] mb-2">
                {form.century} &bull; {form.period} &bull; {form.state}
              </p>
              <h1 className="font-display text-4xl font-bold text-[#1c2026] mb-3">
                {form.title || "Untitled Article"}
              </h1>
              <p className="text-lg text-[#4a515a] mb-6">{form.subtitle}</p>
              <MarkdownRenderer content={form.content} />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-8">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#4a515a] mb-1.5">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. How Town Charters Shaped Early State Assemblies"
                    className="w-full h-10 px-3 bg-[#f5f5eb] border border-[rgba(28,32,38,0.2)] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#4a515a] mb-1.5">
                    Publish Date
                  </label>
                  <input
                    type="date"
                    value={form.publishedAt}
                    onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
                    className="w-full h-10 px-3 bg-[#f5f5eb] border border-[rgba(28,32,38,0.2)] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#4a515a] mb-1.5">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as ArticleStatus })
                    }
                    className="w-full h-10 px-2.5 bg-[#f5f5eb] border border-[rgba(28,32,38,0.2)] text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#4a515a] mb-1.5">
                    Subtitle / Editorial Deck
                  </label>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                    placeholder="Concise supporting sentence beneath the headline"
                    className="w-full h-10 px-3 bg-[#f5f5eb] border border-[rgba(28,32,38,0.2)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#4a515a] mb-1.5">
                    Homepage Feed Excerpt *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.excerpt}
                    onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                    placeholder="2-line summary shown in the chronological feed"
                    className="w-full h-10 px-3 bg-[#f5f5eb] border border-[rgba(28,32,38,0.2)] text-sm"
                  />
                </div>
              </div>

              {/* Taxonomy Assignment Grid (Century / Subject / State + History of Parliament 5 Facets) */}
              <div className="p-5 bg-[#faf8f2] border border-[rgba(28,32,38,0.14)] space-y-4">
                <h3 className="text-xs uppercase tracking-[0.14em] font-bold text-[#3c4489]">
                  Classification &amp; Explore Facet Tags
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#4a515a] mb-1">
                      Century Timeline
                    </label>
                    <select
                      value={form.century}
                      onChange={(e) =>
                        setForm({ ...form, century: e.target.value as CenturyOption })
                      }
                      className="w-full h-9 px-2.5 bg-[#ffffff] border border-[rgba(28,32,38,0.2)] text-sm"
                    >
                      {CENTURIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4a515a] mb-1">
                      Subject Matter
                    </label>
                    <select
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full h-9 px-2.5 bg-[#ffffff] border border-[rgba(28,32,38,0.2)] text-sm"
                    >
                      {SUBJECTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4a515a] mb-1">
                      State / Region
                    </label>
                    <select
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                      className="w-full h-9 px-2.5 bg-[#ffffff] border border-[rgba(28,32,38,0.2)] text-sm"
                    >
                      {APPALACHIAN_AND_REGIONAL_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4a515a] mb-1">
                      Period
                    </label>
                    <select
                      value={form.period}
                      onChange={(e) =>
                        setForm({ ...form, period: e.target.value as PeriodOption })
                      }
                      className="w-full h-9 px-2.5 bg-[#ffffff] border border-[rgba(28,32,38,0.2)] text-sm"
                    >
                      {PERIODS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4a515a] mb-1">
                      Theme
                    </label>
                    <select
                      value={form.theme}
                      onChange={(e) => setForm({ ...form, theme: e.target.value })}
                      className="w-full h-9 px-2.5 bg-[#ffffff] border border-[rgba(28,32,38,0.2)] text-sm"
                    >
                      {THEMES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4a515a] mb-1">
                      Collection
                    </label>
                    <select
                      value={form.collection}
                      onChange={(e) => setForm({ ...form, collection: e.target.value })}
                      className="w-full h-9 px-2.5 bg-[#ffffff] border border-[rgba(28,32,38,0.2)] text-sm"
                    >
                      {COLLECTIONS.map((col) => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4a515a] mb-1">
                      Prime Minister
                    </label>
                    <input
                      type="text"
                      value={form.primeMinister}
                      onChange={(e) =>
                        setForm({ ...form, primeMinister: e.target.value })
                      }
                      className="w-full h-9 px-2.5 bg-[#ffffff] border border-[rgba(28,32,38,0.2)] text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4a515a] mb-1">
                      Monarch
                    </label>
                    <input
                      type="text"
                      value={form.monarch}
                      onChange={(e) => setForm({ ...form, monarch: e.target.value })}
                      className="w-full h-9 px-2.5 bg-[#ffffff] border border-[rgba(28,32,38,0.2)] text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Cover Image & Featured Controls */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                <div className="md:col-span-5">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#4a515a] mb-1.5">
                    Archival Cover Image
                  </label>
                  <select
                    value={form.coverImage}
                    onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                    className="w-full h-10 px-2.5 bg-[#f5f5eb] border border-[rgba(28,32,38,0.2)] text-sm mb-2"
                  >
                    {GALLERY_IMAGES.map((img) => (
                      <option key={img.path} value={img.path}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={form.coverCaption}
                    onChange={(e) => setForm({ ...form, coverCaption: e.target.value })}
                    placeholder="Optional archival caption beneath banner"
                    className="w-full h-9 px-3 bg-[#f5f5eb] border border-[rgba(28,32,38,0.2)] text-xs"
                  />
                </div>

                <div className="md:col-span-4">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#4a515a] mb-1.5">
                    Author Byline
                  </label>
                  <input
                    type="text"
                    value={form.authorName}
                    onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                    placeholder="Author name"
                    className="w-full h-10 px-3 bg-[#f5f5eb] border border-[rgba(28,32,38,0.2)] text-sm mb-2"
                  />
                  <input
                    type="text"
                    value={form.authorRole}
                    onChange={(e) => setForm({ ...form, authorRole: e.target.value })}
                    placeholder="Role / Title"
                    className="w-full h-9 px-3 bg-[#f5f5eb] border border-[rgba(28,32,38,0.2)] text-xs"
                  />
                </div>

                <div className="md:col-span-3 p-4 bg-[#faf8f2] border border-[rgba(28,32,38,0.14)]">
                  <label className="flex items-center gap-2.5 text-sm font-semibold text-[#1c2026] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                      className="w-4 h-4 accent-[#8a2940]"
                    />
                    <span>Feature Above Fold</span>
                  </label>
                  {form.featured && (
                    <div className="mt-2.5">
                      <label className="block text-xs text-[#6c727a] mb-1">
                        Slot Priority (1 = Hero)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={form.featuredRank}
                        onChange={(e) =>
                          setForm({ ...form, featuredRank: Number(e.target.value) || 2 })
                        }
                        className="w-full h-8 px-2 bg-[#ffffff] border border-[rgba(28,32,38,0.2)] text-sm"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-bold text-[#4a515a] mb-1.5">
                  Long-Form Article Body * (Supports ## Headings, &gt; Blockquotes, - Lists, **bold**, *italic*)
                </label>
                <textarea
                  required
                  rows={12}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full p-4 bg-[#f5f5eb] border border-[rgba(28,32,38,0.2)] font-serif-body text-base leading-relaxed focus:outline-none focus:border-[#3c4489]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("articles")}
                  className="px-4 py-2.5 border border-[rgba(28,32,38,0.22)] text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-6 py-2.5 bg-[#3c4489] hover:bg-[#2c336b] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {busy
                    ? "Saving..."
                    : form.editingSlug
                      ? "Save Changes"
                      : "Publish Article"}
                </button>
              </div>
            </>
          )}
        </form>
      )}

      {/* TAB 3: BATCH IMPORT & SEED CONTROLS */}
      {activeTab === "batch" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-[#ffffff] border border-[rgba(28,32,38,0.14)] p-6">
            <div className="flex items-center gap-2 mb-2">
              <FileUp className="w-5 h-5 text-[#3c4489]" />
              <h2 className="font-display text-2xl font-bold text-[#1c2026]">
                Batch Article Importer (JSON)
              </h2>
            </div>
            <p className="text-sm text-[#4a515a] mb-4">
              When your initial batch of articles is ready, paste a JSON array below to
              create or update multiple tagged essays in one Node.js operation.
            </p>
            <textarea
              rows={15}
              value={batchJson}
              onChange={(e) => setBatchJson(e.target.value)}
              className="w-full p-3.5 bg-[#f5f5eb] border border-[rgba(28,32,38,0.2)] font-mono text-xs leading-relaxed mb-4"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => handleBatchAction("import")}
              className="px-5 py-2.5 bg-[#3c4489] hover:bg-[#2c336b] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {busy ? "Importing..." : "Import Batch Now"}
            </button>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <div className="bg-[#ffffff] border border-[rgba(28,32,38,0.14)] p-6">
              <h3 className="font-display text-xl font-bold text-[#1c2026] mb-2">
                Starter Archive Controls
              </h3>
              <p className="text-sm text-[#4a515a] leading-relaxed mb-4">
                Since your article batch isn&apos;t finalized yet, you can restore the 8
                curated starter articles or clear the archive to verify the clean empty
                state.
              </p>
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleBatchAction("reset-seed")}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#26523c] hover:bg-[#1c2026] text-white text-sm font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restore 8 Starter Sample Articles</span>
                </button>
                {confirmClearAll ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleBatchAction("clear")}
                      className="flex-1 px-3 py-2.5 bg-[#8a2940] text-white text-xs font-semibold cursor-pointer"
                    >
                      Confirm Clear All
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(false)}
                      className="px-3 py-2.5 border border-[rgba(28,32,38,0.2)] text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmClearAll(true)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#8a2940] text-[#8a2940] hover:bg-[#8a2940] hover:text-white text-sm font-semibold cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Clear All Articles (Empty State)</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SUBSCRIBERS */}
      {activeTab === "subscribers" && (
        <div className="bg-[#ffffff] border border-[rgba(28,32,38,0.14)] p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-[#26523c]" />
            <h2 className="font-display text-2xl font-bold text-[#1c2026]">
              Dispatch Subscribers
            </h2>
          </div>
          {subscribers.length === 0 ? (
            <p className="text-sm text-[#4a515a]">
              No subscribers yet. Readers who sign up via the Dispatch Subscribe box appear
              here.
            </p>
          ) : (
            <ul className="divide-y divide-[rgba(28,32,38,0.1)] text-sm">
              {subscribers.map((sub) => (
                <li key={sub.id} className="py-3 flex items-center justify-between">
                  <span className="font-semibold text-[#1c2026]">{sub.email}</span>
                  <span className="text-xs text-[#6c727a]">
                    {new Date(sub.subscribedAt).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

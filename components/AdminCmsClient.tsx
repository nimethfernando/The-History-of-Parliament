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
  Article,
  ArticleStatus,
  GALLERY_IMAGES,
  PEOPLE_PRESETS,
  PERIODS,
  PLACES_PRESETS,
  Subscriber,
  THEMES,
  THINGS_PRESETS,
  US_STATES,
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
  theme: string;
  period: string;
  people: string;
  places: string;
  things: string;
}

function createEmptyForm(): EditorFormState {
  return {
    editingSlug: null,
    title: "",
    subtitle: "",
    excerpt: "",
    content:
      "Begin your entry here.\n\n## Historical Context\n\nAdd narrative analysis and source references.\n\n> \"Insert a notable historical quotation here.\"\n\n- Key archival note",
    authorName: "Fellowship Contributor",
    authorRole: "Editorial Desk",
    authorBio: "Anonymous archival contributor to Century Fellowship Society.",
    publishedAt: new Date().toISOString().slice(0, 10),
    coverImage: GALLERY_IMAGES[0].path,
    coverCaption: "",
    featured: false,
    featuredRank: 2,
    status: "published",
    theme: THEMES[0],
    period: PERIODS[1],
    people: PEOPLE_PRESETS[0],
    places: PLACES_PRESETS[0],
    things: THINGS_PRESETS[0],
  };
}

const SAMPLE_BATCH_TEMPLATE = JSON.stringify(
  [
    {
      title: "Petitioning County Courts in the 1770s",
      subtitle: "How local freeholders drafted public instructions.",
      excerpt:
        "A close look at surviving petition rolls from county courts in the late eighteenth century.",
      content:
        "Across rural counties, citizens gathered on court days to approve written instructions.\n\n## County Resolutions\n\nClerks preserved each signature column beside local records.",
      author: {
        name: "Fellowship Contributor",
        role: "Editorial Desk",
        bio: "Anonymous archival contributor to Century Fellowship Society.",
      },
      publishedAt: "2026-12-15",
      coverImage: "/images/facet-period.jpg",
      featured: false,
      status: "published",
      theme: "Civic & Political Life",
      period: "1700s",
      people: "County Freeholders",
      places: "Virginia",
      things: "Charters & Journals",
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

  async function callPhpApi<T>(
    url: string,
    body: unknown
  ): Promise<{ ok: boolean; data: T | null; error?: string }> {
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
        error: "PHP backend not active locally (runs live on Hostinger PHP 8.3 hosting).",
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
      theme: article.theme,
      period: article.period,
      people: article.people,
      places: article.places,
      things: article.things,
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
      theme: form.theme,
      period: form.period,
      people: form.people,
      places: form.places,
      things: form.things,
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
        showNotice("success", `Restored ${result.data.count ?? 0} placeholder articles.`);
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
        a.theme.toLowerCase().includes(q) ||
        a.period.toLowerCase().includes(q) ||
        a.people.toLowerCase().includes(q) ||
        a.places.toLowerCase().includes(q) ||
        a.things.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="max-w-[1152px] mx-auto px-4 sm:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[rgba(0,0,0,0.16)] mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] font-bold text-[#3b2416] mb-1">
            Century Fellowship Society
          </p>
          <h1 className="font-display text-4xl font-bold text-[#000000]">
            Editorial Studio &amp; Archive Manager
          </h1>
          <p className="text-sm text-[#404040] mt-1">
            Publish posts, update placeholder images, and assign Theme, Period, People,
            Places, and Things tags.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openNewComposer}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#3b2416] hover:bg-[#2a190f] text-white text-sm font-semibold cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Article</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[rgba(0,0,0,0.22)] bg-[#ffffff] hover:border-[#3b2416] text-sm font-semibold"
          >
            <Eye className="w-4 h-4" />
            <span>View Homepage</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-7">
        <div className="bg-[#ffffff] border border-[rgba(0,0,0,0.14)] p-4">
          <p className="text-xs uppercase tracking-wider font-bold text-[#6c727a]">
            Published
          </p>
          <p className="font-display text-3xl font-bold text-[#000000] mt-1">
            {publishedCount}
          </p>
        </div>
        <div className="bg-[#ffffff] border border-[rgba(0,0,0,0.14)] p-4">
          <p className="text-xs uppercase tracking-wider font-bold text-[#6c727a]">
            Drafts
          </p>
          <p className="font-display text-3xl font-bold text-[#000000] mt-1">
            {draftCount}
          </p>
        </div>
        <div className="bg-[#ffffff] border border-[rgba(0,0,0,0.14)] p-4">
          <p className="text-xs uppercase tracking-wider font-bold text-[#6c727a]">
            Featured
          </p>
          <p className="font-display text-3xl font-bold text-[#3b2416] mt-1">
            {featuredCount}
          </p>
        </div>
        <div className="bg-[#ffffff] border border-[rgba(0,0,0,0.14)] p-4">
          <p className="text-xs uppercase tracking-wider font-bold text-[#6c727a]">
            Subscribers
          </p>
          <p className="font-display text-3xl font-bold text-[#26523c] mt-1">
            {subscribers.length}
          </p>
        </div>
      </div>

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

      <div className="flex flex-wrap border-b border-[rgba(0,0,0,0.16)] mb-6 gap-1">
        {[
          { id: "articles", label: `All Articles (${articles.length})` },
          {
            id: "compose",
            label: form.editingSlug ? "Edit Article" : "Compose Article",
          },
          { id: "batch", label: "Batch Import & Placeholders" },
          { id: "subscribers", label: `Subscribers (${subscribers.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? "border-[#3b2416] text-[#3b2416] bg-[#ffffff]"
                : "border-transparent text-[#404040] hover:text-[#000000]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: ARTICLES TABLE */}
      {activeTab === "articles" && (
        <div className="bg-[#ffffff] border border-[rgba(0,0,0,0.14)]">
          <div className="p-4 border-b border-[rgba(0,0,0,0.12)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(["all", "published", "draft"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 text-xs uppercase tracking-wider font-bold border cursor-pointer ${
                    statusFilter === status
                      ? "bg-[#3b2416] text-white border-[#3b2416]"
                      : "bg-[#f5f5eb] text-[#404040] border-[rgba(0,0,0,0.14)]"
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
              placeholder="Filter by title, theme, period, people, places, things..."
              className="w-full sm:w-80 h-9 px-3 bg-[#f5f5eb] border border-[rgba(0,0,0,0.18)] text-sm"
            />
          </div>

          {visibleArticles.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#404040]">
              <p className="mb-4">No articles in this view.</p>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={openNewComposer}
                  className="px-4 py-2 bg-[#3b2416] text-white font-semibold cursor-pointer"
                >
                  Compose New Article
                </button>
                <button
                  type="button"
                  onClick={() => handleBatchAction("reset-seed")}
                  className="px-4 py-2 border border-[rgba(0,0,0,0.2)] font-semibold cursor-pointer"
                >
                  Load Placeholder Articles
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#f5f5eb] border-b border-[rgba(0,0,0,0.14)] text-xs uppercase tracking-wider text-[#6c727a]">
                    <th className="py-3 px-4">Article</th>
                    <th className="py-3 px-4">Theme &amp; Period</th>
                    <th className="py-3 px-4">People / Places / Things</th>
                    <th className="py-3 px-4">Featured</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleArticles.map((art) => (
                    <tr
                      key={art.id}
                      className="border-b border-[rgba(0,0,0,0.1)] hover:bg-[#f5f5eb]/40"
                    >
                      <td className="py-3.5 px-4 max-w-sm">
                        <Link
                          href={getArticleHref(art.slug)}
                          className="font-display text-lg font-bold text-[#000000] hover:text-[#3b2416] leading-snug block"
                        >
                          {art.title}
                        </Link>
                        <span className="text-xs text-[#6c727a]">
                          {formatEditorialDate(art.publishedAt)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <span className="font-semibold text-[#3b2416] block">
                          {art.period}
                        </span>
                        <span className="text-[#404040]">{art.theme}</span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#404040]">
                        <div>
                          <strong>People:</strong> {art.people}
                        </div>
                        <div>
                          <strong>Places:</strong> {art.places}
                        </div>
                        <div>
                          <strong>Things:</strong> {art.things}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => toggleFeatured(art)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold border cursor-pointer ${
                            art.featured
                              ? "bg-[#3b2416] text-white border-[#3b2416]"
                              : "bg-[#f5f5eb] text-[#404040] border-[rgba(0,0,0,0.18)]"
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
                              : "bg-[#f5f5eb] text-[#6c727a] border-[rgba(0,0,0,0.2)]"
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
                            className="p-1.5 border border-[rgba(0,0,0,0.2)] hover:border-[#3b2416] text-[#000000] cursor-pointer"
                            title="Edit article"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <Link
                            href={getArticleHref(art.slug)}
                            className="p-1.5 border border-[rgba(0,0,0,0.2)] hover:border-[#26523c] text-[#000000]"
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
                                className="px-2 py-1 border border-[rgba(0,0,0,0.2)] text-xs cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => setConfirmDeleteSlug(art.slug)}
                              className="p-1.5 border border-[rgba(0,0,0,0.2)] hover:border-[#8a2940] text-[#8a2940] cursor-pointer"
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
          className="bg-[#ffffff] border border-[rgba(0,0,0,0.14)] p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[rgba(0,0,0,0.12)]">
            <h2 className="font-display text-2xl font-bold text-[#000000]">
              {form.editingSlug ? `Editing: ${form.title}` : "Publish New Article"}
            </h2>
            <button
              type="button"
              onClick={() => setPreviewMode(!previewMode)}
              className="px-3.5 py-1.5 border border-[rgba(0,0,0,0.22)] text-xs font-semibold hover:border-[#3b2416] cursor-pointer"
            >
              {previewMode ? "Back to Editor" : "Preview Typography"}
            </button>
          </div>

          {previewMode ? (
            <div className="max-w-3xl mx-auto py-4">
              <p className="text-xs uppercase tracking-wider font-bold text-[#3b2416] mb-2">
                {form.theme} &bull; {form.period} &bull; {form.places}
              </p>
              <h1 className="font-display text-4xl font-bold text-[#000000] mb-3">
                {form.title || "Untitled Article"}
              </h1>
              <p className="text-lg text-[#404040] mb-6">{form.subtitle}</p>
              <MarkdownRenderer content={form.content} />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-8">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#404040] mb-1.5">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Town Charters and Civic Halls of the 1780s"
                    className="w-full h-10 px-3 bg-[#f5f5eb] border border-[rgba(0,0,0,0.2)] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#404040] mb-1.5">
                    Publish Date
                  </label>
                  <input
                    type="date"
                    value={form.publishedAt}
                    onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
                    className="w-full h-10 px-3 bg-[#f5f5eb] border border-[rgba(0,0,0,0.2)] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#404040] mb-1.5">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as ArticleStatus })
                    }
                    className="w-full h-10 px-2.5 bg-[#f5f5eb] border border-[rgba(0,0,0,0.2)] text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#404040] mb-1.5">
                    Subtitle / Editorial Deck
                  </label>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                    placeholder="Concise supporting sentence beneath the headline"
                    className="w-full h-10 px-3 bg-[#f5f5eb] border border-[rgba(0,0,0,0.2)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#404040] mb-1.5">
                    Latest Posts Excerpt *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.excerpt}
                    onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                    placeholder="Summary shown on Latest Posts cards"
                    className="w-full h-10 px-3 bg-[#f5f5eb] border border-[rgba(0,0,0,0.2)] text-sm"
                  />
                </div>
              </div>

              {/* Required 5 Tags: THEME, PERIOD, PEOPLE, PLACES, THINGS */}
              <div className="p-5 bg-[#f5f5eb]/65 border border-[rgba(0,0,0,0.14)] space-y-4">
                <h3 className="text-xs uppercase tracking-[0.14em] font-bold text-[#3b2416]">
                  Required Article Tags (Theme, Period, People, Places, Things)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#404040] mb-1">
                      Theme *
                    </label>
                    <input
                      list="cfs-themes-list"
                      required
                      value={form.theme}
                      onChange={(e) => setForm({ ...form, theme: e.target.value })}
                      className="w-full h-9 px-2.5 bg-[#ffffff] border border-[rgba(0,0,0,0.2)] text-sm"
                    />
                    <datalist id="cfs-themes-list">
                      {THEMES.map((t) => (
                        <option key={t} value={t} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#404040] mb-1">
                      Period *
                    </label>
                    <input
                      list="cfs-periods-list"
                      required
                      value={form.period}
                      onChange={(e) => setForm({ ...form, period: e.target.value })}
                      className="w-full h-9 px-2.5 bg-[#ffffff] border border-[rgba(0,0,0,0.2)] text-sm"
                    />
                    <datalist id="cfs-periods-list">
                      {PERIODS.map((p) => (
                        <option key={p} value={p} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#404040] mb-1">
                      People *
                    </label>
                    <input
                      list="cfs-people-list"
                      required
                      value={form.people}
                      onChange={(e) => setForm({ ...form, people: e.target.value })}
                      className="w-full h-9 px-2.5 bg-[#ffffff] border border-[rgba(0,0,0,0.2)] text-sm"
                    />
                    <datalist id="cfs-people-list">
                      {PEOPLE_PRESETS.map((p) => (
                        <option key={p} value={p} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#404040] mb-1">
                      Places *
                    </label>
                    <input
                      list="cfs-places-list"
                      required
                      value={form.places}
                      onChange={(e) => setForm({ ...form, places: e.target.value })}
                      className="w-full h-9 px-2.5 bg-[#ffffff] border border-[rgba(0,0,0,0.2)] text-sm mb-1.5"
                    />
                    <select
                      aria-label="Quick select U.S. State"
                      value={US_STATES.includes(form.places) ? form.places : ""}
                      onChange={(e) => {
                        if (e.target.value) setForm({ ...form, places: e.target.value });
                      }}
                      className="w-full h-8 px-2 bg-[#ffffff] border border-[rgba(0,0,0,0.16)] text-xs text-[#404040]"
                    >
                      <option value="">Quick-pick U.S. State (50)...</option>
                      {US_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <datalist id="cfs-places-list">
                      {PLACES_PRESETS.map((p) => (
                        <option key={p} value={p} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#404040] mb-1">
                      Things *
                    </label>
                    <input
                      list="cfs-things-list"
                      required
                      value={form.things}
                      onChange={(e) => setForm({ ...form, things: e.target.value })}
                      className="w-full h-9 px-2.5 bg-[#ffffff] border border-[rgba(0,0,0,0.2)] text-sm"
                    />
                    <datalist id="cfs-things-list">
                      {THINGS_PRESETS.map((t) => (
                        <option key={t} value={t} />
                      ))}
                    </datalist>
                  </div>
                </div>
              </div>

              {/* Cover Image & Anonymous Byline */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                <div className="md:col-span-5">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#404040] mb-1.5">
                    Article Image
                  </label>
                  <select
                    value={form.coverImage}
                    onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                    className="w-full h-10 px-2.5 bg-[#f5f5eb] border border-[rgba(0,0,0,0.2)] text-sm mb-2"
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
                    placeholder="Optional image caption"
                    className="w-full h-9 px-3 bg-[#f5f5eb] border border-[rgba(0,0,0,0.2)] text-xs"
                  />
                </div>

                <div className="md:col-span-4">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#404040] mb-1.5">
                    Anonymous Byline
                  </label>
                  <input
                    type="text"
                    value={form.authorName}
                    onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                    placeholder="Fellowship Contributor"
                    className="w-full h-10 px-3 bg-[#f5f5eb] border border-[rgba(0,0,0,0.2)] text-sm mb-2"
                  />
                  <input
                    type="text"
                    value={form.authorRole}
                    onChange={(e) => setForm({ ...form, authorRole: e.target.value })}
                    placeholder="Editorial Desk"
                    className="w-full h-9 px-3 bg-[#f5f5eb] border border-[rgba(0,0,0,0.2)] text-xs"
                  />
                </div>

                <div className="md:col-span-3 p-4 bg-[#f5f5eb]/65 border border-[rgba(0,0,0,0.14)]">
                  <label className="flex items-center gap-2.5 text-sm font-semibold text-[#000000] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                      className="w-4 h-4 accent-[#3b2416]"
                    />
                    <span>Feature in Latest</span>
                  </label>
                  {form.featured && (
                    <div className="mt-2.5">
                      <label className="block text-xs text-[#6c727a] mb-1">
                        Display Priority
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={form.featuredRank}
                        onChange={(e) =>
                          setForm({ ...form, featuredRank: Number(e.target.value) || 2 })
                        }
                        className="w-full h-8 px-2 bg-[#ffffff] border border-[rgba(0,0,0,0.2)] text-sm"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-bold text-[#404040] mb-1.5">
                  Article Body * (Supports ## Headings, &gt; Blockquotes, - Lists, **bold**, *italic*)
                </label>
                <textarea
                  required
                  rows={12}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full p-4 bg-[#f5f5eb] border border-[rgba(0,0,0,0.2)] font-serif-body text-base leading-relaxed focus:outline-none focus:border-[#3b2416]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("articles")}
                  className="px-4 py-2.5 border border-[rgba(0,0,0,0.22)] text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-6 py-2.5 bg-[#3b2416] hover:bg-[#2a190f] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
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

      {/* TAB 3: BATCH IMPORT & PLACEHOLDER CONTROLS */}
      {activeTab === "batch" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-[#ffffff] border border-[rgba(0,0,0,0.14)] p-6">
            <div className="flex items-center gap-2 mb-2">
              <FileUp className="w-5 h-5 text-[#3b2416]" />
              <h2 className="font-display text-2xl font-bold text-[#000000]">
                Batch Article Importer (JSON)
              </h2>
            </div>
            <p className="text-sm text-[#404040] mb-4">
              Paste a JSON array of articles tagged with <code>theme</code>,{" "}
              <code>period</code>, <code>people</code>, <code>places</code>, and{" "}
              <code>things</code> to publish a batch at once.
            </p>
            <textarea
              rows={15}
              value={batchJson}
              onChange={(e) => setBatchJson(e.target.value)}
              className="w-full p-3.5 bg-[#f5f5eb] border border-[rgba(0,0,0,0.2)] font-mono text-xs leading-relaxed mb-4"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => handleBatchAction("import")}
              className="px-5 py-2.5 bg-[#3b2416] hover:bg-[#2a190f] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {busy ? "Importing..." : "Import Batch Now"}
            </button>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <div className="bg-[#ffffff] border border-[rgba(0,0,0,0.14)] p-6">
              <h3 className="font-display text-xl font-bold text-[#000000] mb-2">
                Placeholder Controls
              </h3>
              <p className="text-sm text-[#404040] leading-relaxed mb-4">
                Restore the 8 anonymous placeholder articles or clear the archive when
                ready to publish your first batch.
              </p>
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleBatchAction("reset-seed")}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#26523c] hover:bg-[#000000] text-white text-sm font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restore Placeholder Articles</span>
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
                      className="px-3 py-2.5 border border-[rgba(0,0,0,0.2)] text-xs font-semibold cursor-pointer"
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
                    <span>Clear All Articles</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SUBSCRIBERS */}
      {activeTab === "subscribers" && (
        <div className="bg-[#ffffff] border border-[rgba(0,0,0,0.14)] p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-[#26523c]" />
            <h2 className="font-display text-2xl font-bold text-[#000000]">
              Dispatch Subscribers
            </h2>
          </div>
          {subscribers.length === 0 ? (
            <p className="text-sm text-[#404040]">
              No subscribers yet. Readers who sign up via the Dispatch Subscribe box appear
              here.
            </p>
          ) : (
            <ul className="divide-y divide-[rgba(0,0,0,0.1)] text-sm">
              {subscribers.map((sub) => (
                <li key={sub.id} className="py-3 flex items-center justify-between">
                  <span className="font-semibold text-[#000000]">{sub.email}</span>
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

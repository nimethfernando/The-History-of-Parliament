import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  addSubscriber,
  batchImportArticles,
  createArticle,
  deleteArticle,
  getAllArticles,
  getArticleBySlug,
  getSubscribers,
  getTaxonomySummary,
  queryArticles,
  resetToSeedArticles,
  updateArticle,
} from "../lib/articles-store";

let tempDir: string;

describe("Node.js Articles & Subscribers Store", () => {
  before(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "hop-store-test-"));
  });

  after(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it("bootstraps starter seed articles in descending chronological order", async () => {
    const articles = await getAllArticles({ dataDir: tempDir });
    assert.equal(articles.length, 8);
    for (let i = 1; i < articles.length; i += 1) {
      assert.ok(
        articles[i - 1].publishedAt >= articles[i].publishedAt,
        `Expected ${articles[i - 1].publishedAt} >= ${articles[i].publishedAt}`
      );
    }
  });

  it("filters accurately by state, century, and History of Parliament facets", async () => {
    const virginia = await queryArticles({ state: "Virginia" }, tempDir);
    assert.equal(virginia.total, 2);

    const interregnum = await queryArticles({ period: "Interregnum" }, tempDir);
    assert.equal(interregnum.total, 1);
    assert.equal(interregnum.items[0].state, "Massachusetts");

    const century1900s = await queryArticles({ century: "1900s" }, tempDir);
    assert.equal(century1900s.total, 2);
  });

  it("supports creating, updating, featuring, and deleting an article", async () => {
    const created = await createArticle(
      {
        title: "Town Commons of 1781 North Carolina",
        excerpt: "Examining legislative petitions in Piedmont county courts.",
        content:
          "County clerks preserved petitions from freeholders across North Carolina.\n\n## Assembly Journals\n\nEach petition recorded local grievances.",
        century: "1700s",
        subject: "Local History",
        state: "North Carolina",
        theme: "Elections & Franchise",
        period: "Georgian",
        collection: "Local & State Heritage",
        featured: false,
        status: "published",
        publishedAt: "2026-12-16",
      },
      tempDir
    );

    assert.equal(created.slug, "town-commons-of-1781-north-carolina");
    assert.equal(created.featured, false);

    const updated = await updateArticle(
      created.slug,
      { featured: true, featuredRank: 1 },
      tempDir
    );
    assert.ok(updated);
    assert.equal(updated.featured, true);

    const fetched = await getArticleBySlug(created.slug, { dataDir: tempDir });
    assert.ok(fetched);
    assert.equal(fetched.state, "North Carolina");

    const deleted = await deleteArticle(created.slug, tempDir);
    assert.equal(deleted, true);

    const missing = await getArticleBySlug(created.slug, { dataDir: tempDir });
    assert.equal(missing, null);
  });

  it("handles batch import, taxonomy counts, and seed reset", async () => {
    const batch = await batchImportArticles(
      [
        {
          title: "Batch Essay on Ohio Canal Petitions",
          excerpt: "Nineteenth-century legislative debates over state canals.",
          content:
            "State legislators weighed financing schemes across Ohio valleys in 1825.",
          century: "1800s",
          subject: "Political History",
          state: "Ohio",
          theme: "Trade & Rural Life",
          period: "Georgian",
          collection: "Local & State Heritage",
          status: "published",
        },
      ],
      tempDir
    );
    assert.equal(batch.created, 1);

    const summary = await getTaxonomySummary(tempDir);
    assert.equal(summary.totalPublished, 9);
    assert.ok(summary.states.some((s) => s.label === "Ohio" && s.count === 1));

    const reset = await resetToSeedArticles(tempDir);
    assert.equal(reset.length, 8);
  });

  it("deduplicates newsletter subscribers cleanly", async () => {
    const first = await addSubscriber("Reader@Example.com", "Reader", tempDir);
    assert.equal(first.alreadySubscribed, false);

    const second = await addSubscriber("reader@example.com", "Reader", tempDir);
    assert.equal(second.alreadySubscribed, true);

    const all = await getSubscribers(tempDir);
    assert.equal(all.length, 1);
  });
});

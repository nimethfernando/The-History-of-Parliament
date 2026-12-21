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

describe("Articles & Subscribers Store", () => {
  before(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "cfs-store-test-"));
  });

  after(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it("bootstraps starter placeholder articles in descending chronological order", async () => {
    const articles = await getAllArticles({ dataDir: tempDir });
    assert.equal(articles.length, 8);
    for (let i = 1; i < articles.length; i += 1) {
      assert.ok(
        articles[i - 1].publishedAt >= articles[i].publishedAt,
        `Expected ${articles[i - 1].publishedAt} >= ${articles[i].publishedAt}`
      );
    }
  });

  it("filters accurately by Theme, Period, People, Places, and Things", async () => {
    const places = await queryArticles({ places: "Virginia" }, tempDir);
    assert.equal(places.total, 1);

    const period = await queryArticles({ period: "Pre-1700" }, tempDir);
    assert.equal(period.total, 1);
    assert.equal(period.items[0].places, "New England");

    const things = await queryArticles({ things: "Vintage Farm Trucks" }, tempDir);
    assert.equal(things.total, 1);
  });

  it("supports creating, updating, featuring, and deleting an article", async () => {
    const created = await createArticle(
      {
        title: "Town Commons of 1781 Piedmont",
        excerpt: "Examining legislative petitions in Piedmont county courts.",
        content:
          "County clerks preserved petitions from freeholders across rural districts.\n\n## Assembly Journals\n\nEach petition recorded local grievances.",
        theme: "Local Heritage",
        period: "1700s",
        people: "County Freeholders",
        places: "North Carolina",
        things: "County Petitions",
        featured: false,
        status: "published",
        publishedAt: "2026-12-16",
      },
      tempDir
    );

    assert.equal(created.slug, "town-commons-of-1781-piedmont");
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
    assert.equal(fetched.places, "North Carolina");

    const deleted = await deleteArticle(created.slug, tempDir);
    assert.equal(deleted, true);

    const missing = await getArticleBySlug(created.slug, { dataDir: tempDir });
    assert.equal(missing, null);
  });

  it("handles batch import, taxonomy counts, and seed reset", async () => {
    const batch = await batchImportArticles(
      [
        {
          title: "Batch Essay on Canal Petitions",
          excerpt: "Nineteenth-century civic debates over inland canals.",
          content:
            "Legislators weighed financing schemes across river valleys in 1825.",
          theme: "Trade & Rural Life",
          period: "1800s",
          people: "Civic Lawmakers",
          places: "Ohio",
          things: "Canal Ledgers",
          status: "published",
        },
      ],
      tempDir
    );
    assert.equal(batch.created, 1);

    const summary = await getTaxonomySummary(tempDir);
    assert.equal(summary.totalPublished, 9);
    assert.ok(summary.places.some((p) => p.label === "Ohio" && p.count === 1));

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

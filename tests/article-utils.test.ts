import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SEED_ARTICLES } from "../lib/seed-data";
import {
  computeTaxonomySummary,
  filterArticlesList,
  getAdjacentFromList,
  getArticleHref,
} from "../lib/article-utils";

describe("Static Export & Client Article Utilities", () => {
  it("routes prebuilt seed articles to static paths and new slugs to /articles/view/", () => {
    const seedHref = getArticleHref("commons-charters-unwritten-constitution-1789");
    assert.equal(seedHref, "/articles/commons-charters-unwritten-constitution-1789/");

    const dynamicHref = getArticleHref("newly-published-cms-post");
    assert.equal(dynamicHref, "/articles/view/?slug=newly-published-cms-post");
  });

  it("filters articles descending by state, century, period, and search query", () => {
    const va = filterArticlesList(SEED_ARTICLES, { state: "Virginia" });
    assert.equal(va.length, 2);
    assert.ok(va[0].publishedAt >= va[1].publishedAt);

    const search = filterArticlesList(SEED_ARTICLES, { q: "Cromwell" });
    assert.equal(search.length, 1);
    assert.equal(search[0].state, "Massachusetts");
  });

  it("computes taxonomy counts and adjacent articles accurately", () => {
    const summary = computeTaxonomySummary(SEED_ARTICLES);
    assert.equal(summary.totalPublished, 8);
    assert.ok(summary.states.some((s) => s.label === "West Virginia" && s.count === 1));

    const adj = getAdjacentFromList(SEED_ARTICLES, "oliver-cromwells-american-afterlife");
    assert.ok(adj.next);
    assert.ok(adj.previous);
  });
});

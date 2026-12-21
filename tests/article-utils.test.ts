import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SEED_ARTICLES } from "../lib/seed-data";
import { US_STATES } from "../lib/types";
import {
  computeTaxonomySummary,
  filterArticlesList,
  getAdjacentFromList,
  getArticleHref,
} from "../lib/article-utils";

describe("Static Export & Client Article Utilities", () => {
  it("provides all 50 U.S. states sorted alphabetically for Geography / Places tagging", () => {
    assert.equal(US_STATES.length, 50);
    assert.equal(new Set(US_STATES).size, 50);
    assert.equal(US_STATES[0], "Alabama");
    assert.equal(US_STATES[49], "Wyoming");
    assert.ok(US_STATES.includes("West Virginia"));
    assert.ok(!US_STATES.includes("District of Columbia"));
  });
  it("routes prebuilt seed articles to static paths and new slugs to /articles/view/", () => {
    const seedHref = getArticleHref("chambers-charters-unwritten-custom-1789");
    assert.equal(seedHref, "/articles/chambers-charters-unwritten-custom-1789/");

    const dynamicHref = getArticleHref("newly-published-cms-post");
    assert.equal(dynamicHref, "/articles/view/?slug=newly-published-cms-post");
  });

  it("filters articles descending by Theme, Period, People, Places, Things, and search query", () => {
    const britain = filterArticlesList(SEED_ARTICLES, { places: "Britain" });
    assert.equal(britain.length, 2);
    assert.ok(britain[0].publishedAt >= britain[1].publishedAt);

    const period1700s = filterArticlesList(SEED_ARTICLES, { period: "1700s" });
    assert.equal(period1700s.length, 4);

    const people = filterArticlesList(SEED_ARTICLES, { people: "Mountain Farmers" });
    assert.equal(people.length, 1);
    assert.equal(people[0].things, "Vintage Farm Trucks");

    const search = filterArticlesList(SEED_ARTICLES, { q: "New England harbors" });
    assert.equal(search.length, 1);
    assert.equal(search[0].places, "New England");
  });

  it("computes taxonomy counts and adjacent articles accurately", () => {
    const summary = computeTaxonomySummary(SEED_ARTICLES);
    assert.equal(summary.totalPublished, 8);
    assert.ok(summary.places.some((p) => p.label === "West Virginia" && p.count === 1));
    assert.ok(summary.things.some((t) => t.label === "Vintage Farm Trucks" && t.count === 1));

    const adj = getAdjacentFromList(SEED_ARTICLES, "republican-ideals-colonial-town-meetings");
    assert.ok(adj.next);
    assert.ok(adj.previous);
  });
});

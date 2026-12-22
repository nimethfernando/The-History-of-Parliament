import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildDeploySignature,
  chunkUploadBatches,
  diffFileManifests,
  normalizeDeployUrl,
  sha256Hex,
} from "../.github/scripts/https-deploy.mjs";

describe("HTTPS Incremental Deployment Script Utilities", () => {
  it("normalizes deploy URL and builds deterministic HMAC-SHA256 headers", () => {
    assert.equal(normalizeDeployUrl(""), "https://centuryfellowship.com/api/deploy.php");
    assert.equal(
      normalizeDeployUrl("  https://centuryfellowship.com/api/deploy.php  "),
      "https://centuryfellowship.com/api/deploy.php"
    );

    const sig1 = buildDeploySignature('{"action":"manifest"}', "top-secret-key", 1700000000);
    const sig2 = buildDeploySignature('{"action":"manifest"}', "top-secret-key", 1700000000);
    assert.equal(sig1["X-Deploy-Timestamp"], "1700000000");
    assert.equal(sig1["X-Deploy-Signature"], sig2["X-Deploy-Signature"]);
    assert.equal(sig1["X-Deploy-Signature"].length, 64);
    assert.equal(sha256Hex("abc").length, 64);
  });

  it("diffs file manifests cleanly to upload changed files and prune stale files", () => {
    const local = {
      "index.html": "hash-new-index",
      "images/century-fellowship-logo-black.png": "hash-logo",
      "_next/static/new-chunk.js": "hash-chunk-2",
    };
    const remote = {
      "index.html": "hash-old-index",
      "images/century-fellowship-logo-black.png": "hash-logo",
      "_next/static/old-chunk.js": "hash-chunk-1",
      ".ftp-deploy-sync-state.json": "hash-sync",
    };

    const diff = diffFileManifests(local, remote);
    assert.deepEqual(diff.toUpload, ["_next/static/new-chunk.js", "index.html"]);
    assert.deepEqual(diff.toDelete, [".ftp-deploy-sync-state.json", "_next/static/old-chunk.js"]);
  });

  it("chunks upload entries below payload size limit while allowing single large assets", () => {
    const entries = [
      { path: "a.html", contentBase64: "x".repeat(250) },
      { path: "b.html", contentBase64: "y".repeat(200) },
      { path: "big.jpg", contentBase64: "z".repeat(600) },
      { path: "c.html", contentBase64: "w".repeat(100) },
    ];
    const batches = chunkUploadBatches(entries, 400);
    assert.equal(batches.length, 4);
    assert.deepEqual(
      batches.map((b) => b.map((x) => x.path)),
      [["a.html"], ["b.html"], ["big.jpg"], ["c.html"]]
    );
  });
});

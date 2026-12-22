import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isPreservedRemotePath,
  normalizeFtpHost,
  normalizeFtpUser,
  normalizeRemoteDir,
} from "../.github/scripts/ftp-deploy.mjs";

describe("FTP Deployment Script Utilities", () => {
  it("normalizes Hostinger FTP hostnames and usernames", () => {
    assert.equal(normalizeFtpHost("ftp://145.79.25.142/"), "145.79.25.142");
    assert.equal(normalizeFtpHost("  ftps://145.79.25.142/\r\n"), "145.79.25.142");
    assert.equal(
      normalizeFtpUser("  u458282589.centuryfellowship.com \r\n"),
      "u458282589.centuryfellowship.com"
    );
    assert.equal(normalizeRemoteDir("./"), "");
    assert.equal(normalizeRemoteDir("/public_html/"), "/public_html");
  });

  it("preserves runtime data directories and host files while allowing stale asset cleanup", () => {
    assert.equal(isPreservedRemotePath("api/data"), true);
    assert.equal(isPreservedRemotePath("api/data/articles.json"), true);
    assert.equal(isPreservedRemotePath("api/data/subscribers.json"), true);
    assert.equal(isPreservedRemotePath(".well-known/acme-challenge/token"), true);
    assert.equal(isPreservedRemotePath("cgi-bin"), true);
    assert.equal(isPreservedRemotePath("default.php"), true);
    assert.equal(isPreservedRemotePath(".git/config"), true);

    assert.equal(isPreservedRemotePath("_next/static/old-build-id"), false);
    assert.equal(isPreservedRemotePath(".ftp-deploy-sync-state.json"), false);
    assert.equal(isPreservedRemotePath("api/articles.php"), false);
    assert.equal(isPreservedRemotePath(".htaccess"), false);
  });
});

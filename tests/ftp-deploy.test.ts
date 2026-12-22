import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isHostingerCdnIp,
  isPreservedRemotePath,
  normalizeFtpHost,
  normalizeFtpUser,
  normalizeRemoteDir,
  parseFtpTarget,
} from "../.github/scripts/ftp-deploy.mjs";

describe("FTP Deployment Script Utilities", () => {
  it("normalizes Hostinger FTP hostnames, ports, and usernames", () => {
    assert.equal(normalizeFtpHost("ftp://145.79.25.142/"), "145.79.25.142");
    assert.equal(normalizeFtpHost("  ftps://145.79.25.142:21/public_html\r\n"), "145.79.25.142");
    assert.deepEqual(parseFtpTarget("ftp://145.79.25.142:2121/"), {
      host: "145.79.25.142",
      port: 2121,
    });
    assert.equal(isHostingerCdnIp("88.222.243.129"), true);
    assert.equal(isHostingerCdnIp("145.79.25.142"), false);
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

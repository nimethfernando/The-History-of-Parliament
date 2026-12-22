import { createHash, createHmac } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { collectLocalEntries } from "./ftp-deploy.mjs";

const MAX_BATCH_BASE64_BYTES = 400_000;
const PRUNE_BATCH_SIZE = 200;

/** @param {string | undefined} raw */
export function normalizeDeployUrl(raw) {
  const trimmed = (raw ?? "").trim();
  return trimmed || "https://centuryfellowship.com/api/deploy.php";
}

/** @param {Buffer | Uint8Array | string} data */
export function sha256Hex(data) {
  return createHash("sha256").update(data).digest("hex");
}

/**
 * Computes HMAC-SHA256 signature headers for a raw JSON deploy payload.
 * @param {string} rawBody
 * @param {string} secret
 * @param {number} [timestampSec]
 */
export function buildDeploySignature(rawBody, secret, timestampSec = Math.floor(Date.now() / 1000)) {
  const ts = String(timestampSec);
  const bodyHash = sha256Hex(rawBody);
  const signature = createHmac("sha256", secret).update(`${ts}.${bodyHash}`).digest("hex");
  return {
    "X-Deploy-Timestamp": ts,
    "X-Deploy-Signature": signature,
  };
}

/**
 * Diffs local `./out/` hashes against remote server manifest hashes.
 * @param {Record<string, string>} localHashes
 * @param {Record<string, string>} remoteHashes
 */
export function diffFileManifests(localHashes, remoteHashes) {
  const toUpload = [];
  const toDelete = [];

  for (const [relPath, hash] of Object.entries(localHashes)) {
    if (remoteHashes[relPath] !== hash) {
      toUpload.push(relPath);
    }
  }
  for (const relPath of Object.keys(remoteHashes)) {
    if (!(relPath in localHashes)) {
      toDelete.push(relPath);
    }
  }

  toUpload.sort();
  toDelete.sort();
  return { toUpload, toDelete };
}

/**
 * Groups encoded upload entries into bounded payload batches so PHP
 * `post_max_size` limits and CDN request limits are never exceeded.
 * @param {{ path: string; contentBase64: string }[]} entries
 * @param {number} [maxBatchBytes]
 */
export function chunkUploadBatches(entries, maxBatchBytes = MAX_BATCH_BASE64_BYTES) {
  const batches = [];
  let current = [];
  let currentBytes = 0;

  for (const entry of entries) {
    const entrySize = entry.contentBase64.length;
    if (current.length > 0 && currentBytes + entrySize > maxBatchBytes) {
      batches.push(current);
      current = [];
      currentBytes = 0;
    }
    current.push(entry);
    currentBytes += entrySize;
    if (currentBytes >= maxBatchBytes) {
      batches.push(current);
      current = [];
      currentBytes = 0;
    }
  }

  if (current.length > 0) {
    batches.push(current);
  }
  return batches;
}

/**
 * Sends a signed JSON POST request to `deployUrl`.
 * @param {string} deployUrl
 * @param {string} secret
 * @param {unknown} payload
 */
async function postSignedAction(deployUrl, secret, payload) {
  const rawBody = JSON.stringify(payload);
  const headers = {
    "Content-Type": "application/json",
    ...buildDeploySignature(rawBody, secret),
  };

  const response = await fetch(deployUrl, {
    method: "POST",
    headers,
    body: rawBody,
  });

  const text = await response.text();
  let parsed = null;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = null;
  }

  if (!response.ok) {
    const serverMessage =
      parsed && typeof parsed === "object" && "error" in parsed
        ? String(parsed.error)
        : text.slice(0, 200);
    throw new Error(`HTTP ${response.status} from ${deployUrl}: ${serverMessage}`);
  }

  return parsed ?? {};
}

export async function runHttpsDeploy() {
  const deployUrl = normalizeDeployUrl(process.env.DEPLOY_URL);
  const secret = (process.env.DEPLOY_SECRET ?? "").trim();
  const localDir = path.resolve(process.cwd(), "out");

  if (!secret) {
    console.error("::error::Missing DEPLOY_SECRET repository secret.");
    process.exitCode = 1;
    return;
  }

  const { files } = await collectLocalEntries(localDir);
  if (files.size === 0) {
    console.error(`::error::Build output directory "${localDir}" is empty.`);
    process.exitCode = 1;
    return;
  }

  /** @type {Record<string, string>} */
  const localHashes = {};
  /** @type {Map<string, Buffer>} */
  const localContents = new Map();

  for (const relPath of files) {
    const fullPath = path.join(localDir, ...relPath.split("/"));
    const buf = await readFile(fullPath);
    localHashes[relPath] = sha256Hex(buf);
    localContents.set(relPath, buf);
  }

  const manifestRes = await postSignedAction(deployUrl, secret, { action: "manifest" });
  const remoteHashes =
    manifestRes && typeof manifestRes.files === "object" && manifestRes.files !== null
      ? manifestRes.files
      : {};

  const { toUpload, toDelete } = diffFileManifests(localHashes, remoteHashes);
  const unchangedCount = files.size - toUpload.length;
  console.log(
    `Remote manifest: ${Object.keys(remoteHashes).length} files. Local: ${files.size} files (${toUpload.length} to upload, ${unchangedCount} unchanged, ${toDelete.length} stale to prune).`
  );

  const encodedEntries = toUpload.map((relPath) => ({
    path: relPath,
    contentBase64: (localContents.get(relPath) ?? Buffer.alloc(0)).toString("base64"),
  }));
  const batches = chunkUploadBatches(encodedEntries);

  let uploadedTotal = 0;
  for (let i = 0; i < batches.length; i += 1) {
    const res = await postSignedAction(deployUrl, secret, {
      action: "upload",
      files: batches[i],
    });
    uploadedTotal += Number(res.uploaded ?? batches[i].length);
  }

  let deletedTotal = 0;
  for (let i = 0; i < toDelete.length; i += PRUNE_BATCH_SIZE) {
    const slice = toDelete.slice(i, i + PRUNE_BATCH_SIZE);
    const res = await postSignedAction(deployUrl, secret, {
      action: "prune",
      paths: slice,
    });
    deletedTotal += Number(res.deleted ?? 0);
  }

  console.log(`HTTPS deploy complete: uploaded ${uploadedTotal} files, pruned ${deletedTotal} stale files.`);
}

const isEntrypoint =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  runHttpsDeploy().catch((err) => {
    console.error(`::error::HTTPS deploy failed: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  });
}

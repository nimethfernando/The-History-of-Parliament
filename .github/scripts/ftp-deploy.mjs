import { readdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Client } from "basic-ftp";

/** @param {string | undefined} raw */
export function normalizeFtpHost(raw) {
  return (raw ?? "")
    .trim()
    .replace(/^ftps?:\/\//i, "")
    .replace(/\/+$/, "");
}

/** @param {string | undefined} raw */
export function normalizeFtpUser(raw) {
  return (raw ?? "").trim();
}

/** @param {string | undefined} raw */
export function normalizeRemoteDir(raw) {
  const normalized = (raw ?? "").trim().replace(/\\/g, "/");
  if (!normalized || normalized === "." || normalized === "./" || normalized === "/") {
    return "";
  }
  return normalized.replace(/\/+$/, "");
}

/** @param {string} relPath */
export function isPreservedRemotePath(relPath) {
  const clean = relPath.replace(/^\/+|\/+$/g, "");
  if (!clean) {
    return true;
  }
  if (
    clean === ".well-known" ||
    clean.startsWith(".well-known/") ||
    clean === "cgi-bin" ||
    clean.startsWith("cgi-bin/") ||
    clean === "api/data" ||
    clean.startsWith("api/data/") ||
    clean === "default.php"
  ) {
    return true;
  }
  const topSegment = clean.split("/")[0];
  return topSegment.startsWith(".git");
}

/**
 * Recursively collects relative POSIX file and directory paths under `rootDir`.
 * @param {string} rootDir
 * @param {string} [prefix]
 * @param {{ files: Set<string>; dirs: Set<string> }} [acc]
 */
export async function collectLocalEntries(rootDir, prefix = "", acc = { files: new Set(), dirs: new Set() }) {
  const entries = await readdir(rootDir, { withFileTypes: true });
  for (const entry of entries) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      acc.dirs.add(rel);
      await collectLocalEntries(path.join(rootDir, entry.name), rel, acc);
    } else if (entry.isFile()) {
      acc.files.add(rel);
    }
  }
  return acc;
}

/** @param {unknown} err */
function isFtpAuthError(err) {
  const message = err instanceof Error ? err.message : String(err);
  const code = typeof err === "object" && err !== null && "code" in err ? err.code : undefined;
  return code === 530 || /\b530\b/.test(message);
}

/** @param {unknown} err */
function isMissingRemoteError(err) {
  const message = err instanceof Error ? err.message : String(err);
  const code = typeof err === "object" && err !== null && "code" in err ? err.code : undefined;
  return code === 550 || /\b550\b/.test(message);
}

/**
 * Removes remote files/directories missing from the new local export while
 * preserving server data folders and ignoring vanished paths.
 * @param {Client} client
 * @param {Set<string>} localFiles
 * @param {Set<string>} localDirs
 * @param {string} [relPrefix]
 * @param {{ removedFiles: number; removedDirs: number }} [stats]
 */
async function pruneRemoteEntries(client, localFiles, localDirs, relPrefix = "", stats = { removedFiles: 0, removedDirs: 0 }) {
  const entries = await client.list();
  for (const entry of entries) {
    if (!entry.name || entry.name === "." || entry.name === "..") {
      continue;
    }
    const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    if (isPreservedRemotePath(relPath)) {
      continue;
    }

    if (entry.isDirectory) {
      if (!localDirs.has(relPath)) {
        try {
          await client.removeDir(entry.name);
          stats.removedDirs += 1;
        } catch (err) {
          if (!isMissingRemoteError(err)) {
            throw err;
          }
        }
        continue;
      }

      await client.cd(entry.name);
      try {
        await pruneRemoteEntries(client, localFiles, localDirs, relPath, stats);
      } finally {
        await client.cdup();
      }
      continue;
    }

    if (entry.isFile && !localFiles.has(relPath)) {
      try {
        await client.remove(entry.name, true);
        stats.removedFiles += 1;
      } catch (err) {
        if (!isMissingRemoteError(err)) {
          throw err;
        }
      }
    }
  }
  return stats;
}

/**
 * Connects using explicit FTPS first, falling back to plain FTP only when
 * non-authentication transport errors occur.
 * @param {Client} client
 * @param {{ host: string; port: number; user: string; password: string }} creds
 */
async function connectWithTlsFallback(client, creds) {
  try {
    await client.access({
      ...creds,
      secure: true,
      secureOptions: { rejectUnauthorized: false },
    });
    return "ftps";
  } catch (ftpsErr) {
    if (isFtpAuthError(ftpsErr)) {
      throw ftpsErr;
    }
    console.warn(`FTPS handshake failed (${ftpsErr instanceof Error ? ftpsErr.message : String(ftpsErr)}); retrying plain FTP...`);
    await client.access({
      ...creds,
      secure: false,
    });
    return "ftp";
  }
}

export async function runDeploy() {
  const host = normalizeFtpHost(process.env.FTP_SERVER);
  const user = normalizeFtpUser(process.env.FTP_USERNAME);
  const password = process.env.FTP_PASSWORD ?? "";
  const port = Number(process.env.FTP_PORT || "21");
  const targetDir = normalizeRemoteDir(process.env.FTP_TARGET_DIR);
  const localDir = path.resolve(process.cwd(), "out");

  if (!host || !user || !password) {
    console.error("::error::Missing FTP_SERVER, FTP_USERNAME, or FTP_PASSWORD repository secret.");
    process.exitCode = 1;
    return;
  }

  const { files: localFiles, dirs: localDirs } = await collectLocalEntries(localDir);
  if (localFiles.size === 0) {
    console.error(`::error::Build output directory "${localDir}" is empty.`);
    process.exitCode = 1;
    return;
  }

  const client = new Client(30_000);
  try {
    const mode = await connectWithTlsFallback(client, { host, port, user, password });
    console.log(`Connected to ${host}:${port} via ${mode.toUpperCase()} (username length: ${user.length}).`);

    if (targetDir) {
      await client.ensureDir(targetDir);
    }

    console.log(`Uploading ${localFiles.size} static & PHP files from ./out/ to "${targetDir || "./"}"...`);
    await client.uploadFromDir(localDir);

    const pruneStats = await pruneRemoteEntries(client, localFiles, localDirs);
    console.log(
      `Deploy complete. Uploaded ${localFiles.size} files; removed ${pruneStats.removedFiles} stale files and ${pruneStats.removedDirs} stale directories.`
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (isFtpAuthError(err)) {
      console.error(
        `::error::FTP authentication failed (530): ${message}. Verify FTP_USERNAME matches Hostinger -> Files -> FTP Accounts (e.g. u458282589.centuryfellowship.com), FTP_SERVER is ${host}, and reset FTP_PASSWORD in Hostinger + GitHub Secrets if the domain was recently changed.`
      );
    } else {
      console.error(`::error::FTP deploy failed: ${message}`);
    }
    process.exitCode = 1;
  } finally {
    client.close();
  }
}

const isEntrypoint =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  runDeploy().catch((err) => {
    console.error(
      `::error::Unexpected FTP deploy error: ${err instanceof Error ? err.message : String(err)}`
    );
    process.exitCode = 1;
  });
}

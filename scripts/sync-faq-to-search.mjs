// Keep the search service FAQ index source in sync with the website FAQ.
//
// Canonical source: dist/faq.json, generated from src/components/help/catalog.mjs
// and faq-extra.mjs during the site build.
//
// Usage:
//   node scripts/sync-faq-to-search.mjs --check
//   node scripts/sync-faq-to-search.mjs --write
//
// Override the target with SEARCH_FAQ_PATH. The default is the live search-data
// mount used by the search container.

import { createHash } from "node:crypto";
import {
  chmod,
  chown,
  mkdir,
  readFile,
  rename,
  stat,
  writeFile,
} from "node:fs/promises";
import path from "node:path";

const args = new Set(process.argv.slice(2));
const writeMode = args.has("--write");
const requireTarget = args.has("--require-target") || args.has("--strict");
const checkMode = args.has("--check") || !writeMode;

const sourcePath = path.resolve(
  process.env.FAQ_SOURCE_PATH || path.join("dist", "faq.json"),
);
const targetPath = path.resolve(
  process.env.SEARCH_FAQ_PATH ||
    path.join("..", "securefiles", "live", "search_data", "documents", "faq.json"),
);

function normalizeEntry(entry) {
  if (!entry || typeof entry !== "object") return null;
  const input = String(entry.input || "").trim();
  const output = String(entry.output || "").trim();
  if (!input || !output) return null;
  return { input, output };
}

function normalizeList(value) {
  if (!Array.isArray(value)) {
    throw new Error("FAQ source must be a JSON array.");
  }
  const entries = value.map(normalizeEntry);
  if (entries.some((entry) => entry === null)) {
    throw new Error("FAQ source contains an entry without input/output.");
  }
  return entries;
}

function digest(entries) {
  return createHash("sha256")
    .update(JSON.stringify(entries))
    .digest("hex");
}

function byQuestion(entries) {
  return new Map(entries.map((entry) => [entry.input.toLowerCase(), entry]));
}

async function main() {
  let source;
  try {
    source = normalizeList(JSON.parse(await readFile(sourcePath, "utf8")));
  } catch (error) {
    console.error(`Cannot read FAQ source ${sourcePath}: ${error.message}`);
    process.exitCode = 2;
    return;
  }

  if (source.length === 0) {
    console.error("FAQ source is empty; refusing to sync.");
    process.exitCode = 2;
    return;
  }

  let target = null;
  let targetExists = false;
  try {
    await stat(targetPath);
    targetExists = true;
    target = normalizeList(JSON.parse(await readFile(targetPath, "utf8")));
  } catch (error) {
    if (targetExists) {
      console.error(`Cannot read FAQ target ${targetPath}: ${error.message}`);
      process.exitCode = 2;
      return;
    }
  }

  if (!targetExists && checkMode) {
    if (requireTarget) {
      console.error(
        `FAQ target ${targetPath} is missing and --require-target was set.`,
      );
      process.exitCode = 2;
      return;
    }
    console.log(`FAQ target ${targetPath} is not present; skipping drift check.`);
    return;
  }

  const sourceHash = digest(source);
  const targetHash = target ? digest(target) : null;
  const sourceQuestions = byQuestion(source);
  const targetQuestions = target ? byQuestion(target) : new Map();

  const missing = [...sourceQuestions.keys()].filter(
    (question) => !targetQuestions.has(question),
  );
  const extra = [...targetQuestions.keys()].filter(
    (question) => !sourceQuestions.has(question),
  );

  console.log(`Source: ${sourcePath}`);
  console.log(`Target: ${targetPath}`);
  console.log(`Source entries: ${source.length}`);
  console.log(`Target entries: ${target ? target.length : "missing"}`);
  console.log(`Source sha256: ${sourceHash}`);
  if (targetHash) console.log(`Target sha256: ${targetHash}`);
  if (missing.length) console.log(`Missing from target: ${missing.length}`);
  if (extra.length) console.log(`Extra in target: ${extra.length}`);

  if (missing.length) {
    console.log("First missing:");
    for (const question of missing.slice(0, 5)) {
      console.log(`  - ${sourceQuestions.get(question).input}`);
    }
  }
  if (extra.length) {
    console.log("First extra:");
    for (const question of extra.slice(0, 5)) {
      console.log(`  - ${targetQuestions.get(question).input}`);
    }
  }

  const inSync =
    targetExists && sourceHash === targetHash && missing.length === 0 && extra.length === 0;

  if (checkMode) {
    if (!inSync) {
      console.error("FAQ search copy is out of sync. Run: npm run sync:faq-search");
      process.exitCode = 1;
      return;
    }
    console.log("FAQ search copy is in sync.");
    return;
  }

  if (inSync) {
    console.log("FAQ search copy already in sync; no write needed.");
    return;
  }

  await mkdir(path.dirname(targetPath), { recursive: true });
  const tempPath = `${targetPath}.tmp-${process.pid}`;
  await writeFile(tempPath, `${JSON.stringify(source, null, 2)}\n`, "utf8");

  // The search container reads this file as its own UID/GID (1654), so keep the
  // target directory's group and a group-readable mode instead of the writer's
  // default ownership. This lets a normal user refresh the file without root.
  try {
    const dirStat = await stat(path.dirname(targetPath));
    await chown(tempPath, -1, dirStat.gid);
    await chmod(tempPath, 0o660);
  } catch (error) {
    console.warn(
      `Could not match target group/mode (${error.code || error.message}); check container read access.`,
    );
  }

  await rename(tempPath, targetPath);
  console.log(`Wrote ${source.length} FAQ entries to ${targetPath}`);
  console.log("Reindex the search `documents` index so the running service sees them.");
}

await main();

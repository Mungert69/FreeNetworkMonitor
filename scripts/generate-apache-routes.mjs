import { chmod, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { publicPaths, canonicalPublicPath } from "../src/site-pages.mjs";
import { guides } from "../src/components/help/catalog.mjs";
import { libraryGuides, libraryPath } from "../src/components/library/catalog.mjs";
import { articles } from "../src/components/articles/catalog.mjs";

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function normalizeGonePath(value) {
  return String(value).trim().replace(/^\/+|\/+$/g, "");
}

export function validateGonePaths(paths) {
  if (!Array.isArray(paths)) throw new Error("Gone paths config must contain a paths array");
  const seen = new Set();
  const normalized = [];
  for (const value of paths) {
    if (typeof value !== "string" || !value.trim()) throw new Error("Gone paths contains an empty entry");
    const route = normalizeGonePath(value);
    if (!route) throw new Error("Gone paths contains an empty path");
    if (/[\s?#]/.test(route)) throw new Error(`Gone path cannot contain whitespace, query or fragment: "${route}"`);
    if (route.includes("..")) throw new Error(`Gone path cannot traverse directories: "${route}"`);
    if (seen.has(route)) throw new Error(`Gone paths contains duplicate entry "${route}"`);
    seen.add(route);
    normalized.push(route);
  }
  return normalized;
}

export function renderGoneRules(paths) {
  const normalized = validateGonePaths(paths);
  if (normalized.length === 0) return "# No retired public paths.";
  return normalized
    .map((route) => `RewriteRule ^${escapeRegex(route)}/?$ - [G,L,NC]`)
    .join("\n");
}

export function buildPublicRoutes() {
  return [
    ...Object.values(publicPaths).filter((route) => route !== "/"),
    ...articles.map(({ path: articlePath }) => articlePath),
    ...guides.map(({ slug }) => `/docs/${slug}`),
    ...libraryGuides.map(({ slug }) => libraryPath(slug)),
  ];
}

export function renderPublicAliases(paths) {
  return paths.map((route) => {
    const canonical = canonicalPublicPath(route);
    // The condition is case-sensitive; the alias match is case-insensitive.
    // Canonical requests pass through, while case/index/slash aliases redirect once.
    return `RewriteCond %{REQUEST_URI} !^${canonical}$\nRewriteRule ^${route.slice(1)}(?:/index\\.html|/)?$ ${canonical} [R=301,L,NC]`;
  }).join("\n\n");
}

export function validateNoLiveConflicts({ root, gonePaths, livePaths }) {
  const liveCanonical = new Set(
    livePaths.map((route) => canonicalPublicPath(route).replace(/^\/+|\/+$/g, "").toLowerCase()),
  );
  for (const route of gonePaths) {
    if (liveCanonical.has(route.toLowerCase())) {
      throw new Error(`Gone path "/${route}" conflicts with a live public route`);
    }
    if (existsSync(path.join(root, "dist", `${route}.html`)) || existsSync(path.join(root, "dist", route, "index.html"))) {
      throw new Error(`Gone path "/${route}" still exists in dist`);
    }
  }
}

export async function generateApacheRoutes({ root = process.cwd() } = {}) {
  const paths = buildPublicRoutes();
  const aliases = renderPublicAliases(paths);
  const goneConfig = JSON.parse(await readFile(path.join(root, "config", "gone-paths.json"), "utf8"));
  const gonePaths = validateGonePaths(goneConfig.paths);
  validateNoLiveConflicts({ root, gonePaths, livePaths: paths });
  const goneRules = renderGoneRules(gonePaths);
  const template = await readFile(path.join(root, "htaccess"), "utf8");
  for (const marker of ["# GENERATED_GONE", "# GENERATED_PUBLIC_ALIASES"]) {
    if (!template.includes(marker)) throw new Error(`Missing Apache route marker ${marker}`);
  }
  const output = template
    .replace("# GENERATED_GONE", () => goneRules)
    .replace("# GENERATED_PUBLIC_ALIASES", () => aliases);
  const outputPath = path.join(root, "dist", ".htaccess");
  await writeFile(outputPath, output, { mode: 0o644 });
  // The mode option only applies when the file is created; enforce it for
  // rebuilds and restrictive build umasks as well.
  await chmod(outputPath, 0o644);
  return { paths, gonePaths, outputPath, output };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await generateApacheRoutes();
  console.log(
    `Generated Apache aliases for ${result.paths.length} public routes and ${result.gonePaths.length} gone paths.`,
  );
}

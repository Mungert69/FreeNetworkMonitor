import { chmod, readFile, writeFile } from "node:fs/promises";
import { publicPaths, canonicalPublicPath } from "../src/site-pages.mjs";
import { guides } from "../src/components/help/catalog.mjs";
import { libraryGuides, libraryPath } from "../src/components/library/catalog.mjs";
import { articles } from "../src/components/articles/catalog.mjs";

const paths = [
  ...Object.values(publicPaths).filter(path => path !== "/"),
  ...articles.map(({ path }) => path),
  ...guides.map(({ slug }) => `/docs/${slug}`),
  ...libraryGuides.map(({ slug }) => libraryPath(slug)),
];
const aliases = paths.map(path => {
  const canonical = canonicalPublicPath(path);
  // The condition is case-sensitive; the alias match is case-insensitive.
  // Canonical requests pass through, while case/index/slash aliases redirect once.
  return `RewriteCond %{REQUEST_URI} !^${canonical}$\nRewriteRule ^${path.slice(1)}(?:/index\\.html|/)?$ ${canonical} [R=301,L,NC]`;
}).join("\n\n");
const template = await readFile("htaccess", "utf8");
if (!template.includes("# GENERATED_PUBLIC_ALIASES")) throw new Error("Missing public route marker");
await writeFile("dist/.htaccess", template.replace("# GENERATED_PUBLIC_ALIASES", aliases), { mode: 0o644 });
// The mode option only applies when the file is created; enforce it for
// rebuilds and restrictive build umasks as well.
await chmod("dist/.htaccess", 0o644);
console.log(`Generated Apache aliases for ${paths.length} public routes.`);

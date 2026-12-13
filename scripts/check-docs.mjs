// Run after npm run build. Verify the shipped HTML, not just the React catalogue.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { guides, faqItems } from "../src/components/help/catalog.mjs";
import { articles } from "../src/components/articles/catalog.mjs";
import { canonicalPublicPath } from "../src/site-pages.mjs";
const site = (
  process.env.PUBLIC_SITE_URL || "https://readyforquantum.com"
).replace(/\/$/, "");
const articlePaths = new Set(articles.map(({ path }) => path));
const sitemap = await readFile("dist/sitemap.xml", "utf8");
const checkedPaths = [
  "/",
  "/subscription",
  "/features",
  "/docs",
  "/download",
  "/faq",
  ...articles.map(({ path }) => path),
  ...guides.map((g) => `/docs/${g.slug}`),
];
for (const path of checkedPaths) {
  const html = await readFile(path === "/" ? "dist/index.html" : `dist${path}/index.html`, "utf8");
  assert.ok(
    html.includes('<main class="nm-document">'),
    `${path} has readable initial HTML`,
  );
  assert.ok(
    html.includes(`<link rel="canonical" href="${site + canonicalPublicPath(path)}">`),
    `${path} canonical`,
  );
  assert.equal((html.match(/<meta name="description"/g) || []).length, 1);
  assert.ok(
    sitemap.includes(`<loc>${site + canonicalPublicPath(path)}</loc>`),
    `${path} in sitemap`,
  );
  const data = JSON.parse(
    html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1],
  );
  const expectedUrl = site + canonicalPublicPath(path);
  const pageNode = data["@graph"].find((node) => node.url === expectedUrl);
  const breadcrumb = data["@graph"].find((node) => node["@type"] === "BreadcrumbList");
  assert.ok(pageNode, `${path} has a page node`);
  assert.equal(pageNode.url, expectedUrl);
  if (path.startsWith("/docs/") || articlePaths.has(path)) {
    assert.equal(pageNode["@type"], "TechArticle");
    assert.ok(html.includes("<article>"));
    assert.equal(breadcrumb.itemListElement.length, 3);
  }
  if (articlePaths.has(path))
    assert.ok(html.includes("Quick answer"), `${path} has a direct answer`);
  if (path === "/faq")
    assert.equal(pageNode.mainEntity.length, faqItems.length);
}
const appShell = await readFile("dist/app.html", "utf8");
assert.ok(appShell.includes('name="robots" content="noindex,nofollow"'), "app shell noindex");
assert.ok(appShell.includes('<div id="root"></div>'), "app shell has SPA root");

const homeHtml = await readFile("dist/index.html", "utf8");
assert.ok(homeHtml.includes("Quantum-secure your stack"), "Home article is readable without JavaScript");
assert.ok(homeHtml.includes('href="/docs/alerts/"'), "Home links to feature guides");
const plansHtml = await readFile("dist/subscription/index.html", "utf8");
assert.ok(plansHtml.includes("current plan prices and allowances"), "Plans explain live pricing");
assert.ok(plansHtml.includes('href="/dashboard?initViewSub=true"'), "Plans retain the account entry point");
const sensorHtml = await readFile("dist/docs/sensors/index.html", "utf8");
for (const reference of [
  "communityarchive.victronenergy.com",
  "docs.ruuvi.com",
  "bthome.io",
])
  assert.ok(sensorHtml.includes(reference));
console.log(
  `All ${checkedPaths.length} generated public pages have readable content, canonical URLs, structured data and sitemap entries.`,
);

const faqExport = JSON.parse(await readFile("dist/faq.json", "utf8"));
assert.equal(faqExport.length, faqItems.length);
for (const [i, q] of faqItems.entries()) {
  assert.equal(faqExport[i].input, q.question);
  assert.ok(faqExport[i].output.includes(q.answer));
  assert.ok(faqExport[i].output.includes(`/faq/#${q.id}`));
}
console.log(`Validated ${faqExport.length} index-compatible FAQ records.`);

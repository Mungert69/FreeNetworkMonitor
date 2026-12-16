import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";

const root = process.cwd();
const contentDir = path.resolve(
  process.env.CONTENT_DIR || path.join(root, "..", "NetworkMonitorContent"),
);
const generatedDir = path.join(root, "src", "generated", "content");

async function loadItems(relativeDir) {
  const directory = path.join(contentDir, relativeDir);
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  const items = [];

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
    if (entry.name.startsWith("_")) continue;
    const parent = entry.parentPath ?? entry.path ?? directory;
    const filePath = path.join(parent, entry.name);
    const raw = await readFile(filePath, "utf8");
    const parsed = matter(raw);
    items.push({
      ...parsed.data,
      body: parsed.content.trim(),
    });
  }

  return items.sort((a, b) => a.id.localeCompare(b.id));
}

async function writeModule(filename, exportName, value) {
  await writeFile(
    path.join(generatedDir, filename),
    `export const ${exportName} = ${JSON.stringify(value, null, 2)};\n`,
    "utf8",
  );
}

async function copyBody(relativeDir, slug, body) {
  const target = path.join(generatedDir, relativeDir, `${slug}.md`);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, body, "utf8");
}

await rm(generatedDir, { recursive: true, force: true });
await mkdir(generatedDir, { recursive: true });

const [faqItems, docs, library, articles] = await Promise.all([
  loadItems("content/faq"),
  loadItems("content/docs").then((items) =>
    items.filter((item) => item.status === "published"),
  ),
  loadItems("content/library").then((items) =>
    items.filter((item) => item.status === "published"),
  ),
  loadItems("content/articles"),
]);

const allById = new Map(
  [...docs, ...library, ...articles].map((item) => [item.id, item]),
);

const helpGuides = docs.map((item) => ({
  slug: item.slug,
  group: item.categories?.[0] || "start",
  title: item.title,
  summary: item.summary,
  platforms: item.platforms?.length ? item.platforms : ["All agents"],
  tags: (item.tags ?? []).join(" "),
  lastVerified: item.last_verified || "",
}));

const helpFaq = faqItems.map((item) => {
  const faq = item.faq?.[0] ?? {};
  return {
    id: item.id.replace(/^faq:/, ""),
    group: item.group || "manage",
    question: faq.question || item.title,
    answer: faq.answer || item.summary,
    ...(item.guide ? { guide: item.guide } : {}),
    ...(item.href ? { href: item.href } : {}),
    ...(item.link_label ? { linkLabel: item.link_label } : {}),
  };
});

const librarySlugs = new Set(library.map((item) => item.slug));

const libraryGuides = library.map((item) => ({
  slug: item.slug,
  group: item.categories?.[0] || "foundations",
  title: item.title,
  summary: item.summary,
  platforms: item.platforms?.length ? item.platforms : ["All agents"],
  tags: (item.tags ?? []).join(" "),
  lastVerified: item.last_verified || "",
  related: (item.related ?? [])
    .map((related) => related.id)
    .filter((id) => id.startsWith("library:"))
    .map((id) => id.split(":").pop())
    .filter((slug) => librarySlugs.has(slug)),
  questions: (item.faq ?? []).map((faq) => faq.question),
  answers: (item.faq ?? []).map((faq) => faq.answer),
}));

const articleItems = articles.map((item) => ({
  slug: item.slug,
  path: new URL(item.url).pathname.replace(/\/$/, ""),
  title: item.title,
  summary: item.summary,
  published: item.published_at,
  lastVerified: item.last_verified,
  faq: (item.faq ?? []).map((faq) => ({
    question: faq.question,
    answer: faq.answer,
  })),
  related: (item.related ?? [])
    .map((related) => {
      const target = allById.get(related.id);
      if (!target) return null;
      return {
        href: target.url,
        title: target.title,
        text: related.reason || target.summary,
      };
    })
    .filter(Boolean),
}));

await Promise.all([
  writeModule("help-guides.mjs", "guides", helpGuides),
  writeModule("help-faq.mjs", "faqItems", helpFaq),
  writeModule("library-guides.mjs", "libraryGuides", libraryGuides),
  writeModule("articles.mjs", "articles", articleItems),
  ...docs.map((item) => copyBody("help/content", item.slug, item.body)),
  ...library.map((item) => copyBody("library/content", item.slug, item.body)),
  ...articles.map((item) => copyBody("articles/content", item.slug, item.body)),
]);

console.log(
  `Generated frontend content: ${helpGuides.length} docs, ${helpFaq.length} FAQ, ${libraryGuides.length} library, ${articleItems.length} articles.`,
);

// Build-time HTML for the same public guides React displays. No second copy of prose.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  guides,
  groups,
  faqItems,
  downloads,
  headingId,
} from "../src/components/help/catalog.mjs";
import {
  collectionForGroup,
  libraryGuides,
  libraryGroups,
  libraryGroupsForCollection,
  libraryPath,
} from "../src/components/library/catalog.mjs";
import { articles } from "../src/components/articles/catalog.mjs";
import { homeMetadata, plansMetadata } from "../src/public-page-metadata.mjs";
import { featureIntro, featureHighlights } from "../src/components/help/feature-highlights.mjs";
import { canonicalPublicPath } from "../src/site-pages.mjs";
const h = React.createElement;
const site = (
  process.env.PUBLIC_SITE_URL || "https://readyforquantum.com"
).replace(/\/$/, "");
// Reset previously generated SEO/content so rerunning after a build is safe.
const template = (await readFile("dist/index.html", "utf8"))
  .replace(/<link rel="canonical"[^>]*>/g, "")
  .replace(/<meta property="og:[^>]*>/g, "")
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")
  .replace(/<style id="nm-document-style">[\s\S]*?<\/style>/g, "")
  .replace(/<div id="root">[\s\S]*?<\/div>/, '<div id="root"></div>');
// Private application routes must never serve the prerendered homepage. Keep a
// dedicated SPA shell with an explicit noindex, then route dashboard/login to it.
const appShell = template
  .replace(/<title>[\s\S]*?<\/title>/, "<title>Quantum Network Monitor</title>")
  .replace(/<meta name="description"[\s\S]*?>/, "")
  .replace(/<meta name="keywords"[\s\S]*?>/, "")
  .replace(/<noscript>[\s\S]*?<\/noscript>/, "")
  .replace(/<\/head>/, '<meta name="robots" content="noindex,nofollow"></head>');
await writeFile("dist/app.html", appShell);

const quantumFeatured = [
  "provider-test",
  "segmentation",
  "tls-pqc-layers",
  "evidence",
  "openssl",
  "docker",
]
  .map((slug) => libraryGuides.find((guide) => guide.slug === slug))
  .filter(Boolean);

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const link = (url, title) => `<a href="${esc(canonicalPublicPath(url))}">${esc(title)}</a>`;
const cards = (items) =>
  items
    .map(
      (g) =>
        `<section><h2>${link(`/docs/${g.slug}`, g.title)}</h2><p>${esc(g.summary)}</p></section>`,
    )
    .join("");
const libraryCards = (items) =>
  items
    .map(
      (g) =>
        `<section><h2>${link(libraryPath(g.slug), g.title)}</h2><p>${esc(g.summary)}</p></section>`,
    )
    .join("");
const nav = `<nav aria-label="Product help">${[
  ["/", "Home"],
  ["/features", "Features"],
  ["/docs", "Guides"],
  ["/library", "Library"],
  ["/download", "Get an agent"],
  ["/faq", "FAQ"],
  ["/subscription", "Plans"],
  ["/dashboard", "Dashboard"],
]
  .map(([u, t]) => link(u, t))
  .join(" · ")}</nav>`;
const pages = [
  {
    path: "/",
    title: homeMetadata.title,
    summary: homeMetadata.summary,
    body: `<h2>Quantum-secure your stack</h2><p>Browsers already negotiate post-quantum key exchange. Most origins do not. Pick your web server, OS, database or CDN and get the fix, the check that proves it and the automation that keeps it that way.</p><p>Roughly 70% of browser traffic to Cloudflare’s edge is protected with hybrid ML-KEM, while only about 15% of origin servers use it. The first US national-security deadline is 2027.</p><p>${link("/ai-network-monitoring", "What AI network monitoring does, what it does not do, and how to verify it")}.</p>${libraryCards(libraryGuides.slice(0, 6))}<p>${link("/library", "Browse the library")} · ${link("https://blog.readyforquantum.com/posts/thepqcgapbrowsersarereadyoriginsarenot/", "Read the NSA brief")} · ${link("/docs/quantum", "Quantum readiness docs")}</p><h2>Monitor from the location you choose</h2><p>Use Linux, Windows, Android 10+ or ESP32 agents to monitor websites, local services and supported Bluetooth sensors. View measurements, trends and failures on the website.</p>${cards(guides.filter(g => ["endpoints", "platforms", "sensors", "charts", "alerts", "reports", "assistant", "quantum"].includes(g.slug)))}<h2>Get started</h2><p>${link("/download", "Choose and enrol an agent")} · ${link("/docs/getting-started", "Set up your first monitor")} · ${link("/subscription", "Compare plans")}</p>`,
  },
  {
    path: "/subscription",
    title: plansMetadata.title,
    summary: plansMetadata.summary,
    body: `<h2>Compare current plans</h2><p>Enable JavaScript to load current plan prices and allowances from the subscription service. Sign in to view your current plan and manage your subscription.</p><p>${link("/dashboard?initViewSub=true", "Sign in and manage your subscription")} · ${link("/faq", "Read plan and billing questions")} · ${link("/docs/account", "Account and subscription guide")}</p><h2>Explore what you can do</h2>${cards(guides.filter(g => ["getting-started", "platforms", "alerts", "reports", "assistant"].includes(g.slug)))}`,
  },
  {
    path: "/docs",
    title: "Guides",
    summary:
      "Practical guides to website monitoring, Bluetooth sensors, alerts, diagnostics and all supported agents.",
    body: cards(guides),
    type: "CollectionPage",
  },
  {
    path: "/features",
    title: featureIntro.title,
    summary: featureIntro.summary,
    body: featureHighlights.map(section => `<section id="${section.id}"><h2>${esc(section.title)}</h2><p>${esc(section.description)}</p>${section.cards.map(card => `<h3>${esc(card.title)}</h3><p>${esc(card.text)}</p><p>${link(card.href, card.link)}</p>`).join("")}</section>`).join("") + groups
      .map(
        (g) =>
          `<h2>${esc(g.title)}</h2><p>${esc(g.description)}</p>${cards(guides.filter((x) => x.group === g.id))}`,
      )
      .join(""),
    type: "CollectionPage",
  },
  {
    path: "/download",
    title: "Download and set up your agent",
    summary:
      "Install Network Monitor or Quantum Secure on Windows and Android 10+, run the Linux Docker agent or set up a compatible ESP32-S3.",
    body: `<h2>How to enrol your agent</h2><p>Windows and Android apps offer setup controls. Linux/Docker and ESP32 have no graphical setup interface: read the agent log, open its printed authorisation URL in a browser, sign in and approve, then return to the log to confirm registration. Use the same account on the dashboard.</p><p>${link("/docs/linux#enrol-the-agent-through-its-logs", "Linux/Docker log instructions")} · ${link("/docs/esp32#enrol-the-board-through-its-serial-log", "ESP32 serial instructions")}</p><h2>Linux / Docker</h2><p>${link("/docs/linux", "Docker installation and authorisation")}</p><h2>Windows</h2><p>${link(downloads.windowsAgent, "Network Monitor in the Microsoft Store")} · ${link(downloads.windowsQuantum, "Quantum Secure in the Microsoft Store")} · ${link("/docs/windows", "Windows setup")}</p><h2>Android</h2><p>Android 10 (API 29) or later is required.</p><p>${link(downloads.androidAgent, "Network Monitor on Google Play")} · ${link(downloads.androidQuantum, "Quantum Secure on Google Play")} · ${link("/docs/android", "Android setup")}</p><h2>ESP32-S3</h2><p>${link(downloads.firmware, "Live firmware releases")} · ${link("/docs/esp32", "Board setup and updates")}</p><p>${link("/docs/platforms", "Compare platform capabilities")} before choosing an agent.</p>`,
  },
  {
    path: "/faq",
    title: "Frequently asked questions",
    summary:
      "Answers about setup, Bluetooth metrics, alerts, charts, AI diagnostics and Network Monitor agents.",
    body: faqItems
      .map(
        (q) =>
          `<section id="${q.id}"><h2>${esc(q.question)}</h2><p>${esc(q.answer)}</p><p>${link(q.guide ? `/docs/${q.guide}` : q.href, q.linkLabel || "Read the guide")}</p></section>`,
      )
      .join(""),
    type: "FAQPage",
  },
];

for (const article of articles) {
  const content = await readFile(
    `src/generated/content/articles/content/${article.slug}.md`,
    "utf8",
  );
  const sections = [...content.matchAll(/^## (.+)$/gm)];
  const body = renderToStaticMarkup(
    h(
      ReactMarkdown,
      {
        remarkPlugins: [remarkGfm],
        urlTransform: (url) => canonicalPublicPath(defaultUrlTransform(url)),
        components: {
          h2: ({ children }) =>
            h("h2", { id: headingId(String(children)) }, children),
        },
      },
      content,
    ),
  );
  pages.push({
    path: article.path,
    title: article.title,
    summary: article.summary,
    body: `<nav aria-label="On this page">${sections.map((m) => link(`#${headingId(m[1])}`, m[1])).join(" · ")}</nav><article>${body}</article><h2>Related reading</h2><p>${article.related.map((item) => link(item.href, item.title)).join(" · ")}</p><p>${link("/?assistant=open", "Run a check with the assistant")} · ${link("/docs/getting-started", "Add your first monitor")}</p>`,
    type: "TechArticle",
    published: article.published,
    lastVerified: article.lastVerified,
    faq: article.faq,
  });
}

for (const guide of guides) {
  const content = await readFile(
    `src/generated/content/help/content/${guide.slug}.md`,
    "utf8",
  );
  const sections = [...content.matchAll(/^## (.+)$/gm)];
  const body = renderToStaticMarkup(
    h(
      ReactMarkdown,
      {
        remarkPlugins: [remarkGfm], urlTransform: (url) => canonicalPublicPath(defaultUrlTransform(url)),
        components: {
          h2: ({ children }) =>
            h("h2", { id: headingId(String(children)) }, children),
        },
      },
      content,
    ),
  );
  pages.push({
    path: `/docs/${guide.slug}`,
    title: guide.title,
    summary: guide.summary,
    body: `<nav aria-label="On this page">${sections.map((m) => link(`#${headingId(m[1])}`, m[1])).join(" · ")}</nav><article>${body}</article><h2>Keep exploring</h2>${cards(guides.filter((x) => x.group === guide.group && x.slug !== guide.slug).slice(0, 3))}`,
    type: "TechArticle",
  });
}
pages.push(
  {
    path: "/library",
    title: "Ready for Quantum Library",
    summary:
      "Practical guides for post-quantum TLS readiness and security operations, with verification steps, clear limits and authoritative sources.",
    body: `<h2>Browse the collections</h2><p>${link("/library/quantum-secure", "Quantum-secure your stack")} · ${link("/library/security-operations", "Security operations library")}</p><h2>Start with the system or task you run</h2><p>Use the guides for bounded verification steps. They do not replace scope, authorisation or professional judgement.</p>${libraryGroups
      .map((group) => {
        const items = libraryGuides.filter((guide) => guide.group === group.id);
        return items.length
          ? `<h2>${esc(group.title)}</h2><p>${esc(group.description)}</p>${libraryCards(items)}`
          : "";
      })
      .join("")}<h2>Next step</h2><p>${link("/?assistant=open", "Open the assistant")} · ${link("/docs", "Browse product guides")} · ${link("/library/quantum-secure", "Quantum-secure library")}</p>`,
    type: "CollectionPage",
  },
  {
    path: "/library/quantum-secure",
    title: "Quantum-secure your stack",
    summary:
      "Pick your web server, OS, database or CDN, apply the tested fix and prove the negotiated post-quantum TLS group.",
    body: `<h2>Start with the hop you control</h2><p>Roughly 70% of browser traffic to Cloudflare’s edge uses hybrid post-quantum key exchange, while only about 15% of origin servers do. The edge and the origin are separate results.</p><h2>Start with these guides</h2>${libraryCards(quantumFeatured)}<p>${link("/library", "Browse all guides")} · ${link("/?assistant=open", "Check a system")} · ${link("https://blog.readyforquantum.com/posts/thepqcgapbrowsersarereadyoriginsarenot/", "Read the NSA brief")}</p><h2>What the checks prove</h2><p><code>quantum</code> tests the session key exchange. <code>quantumcert</code> tests the certificate property. They are separate results. A classical result is not proof that the system cannot support post-quantum TLS.</p>`,
    type: "CollectionPage",
  },
  {
    path: "/library/security-operations",
    title: "Security operations library",
    summary:
      "Practical guides for authorised diagnostics, evidence and safe session handling.",
    body: `<h2>Start with the task and agent</h2><p>Use these guides for authorised diagnostics, session handling, evidence and cleanup. Run tests only on systems you own or have explicit permission to test.</p>${libraryGroupsForCollection("security-operations")
      .map((group) => {
        const items = libraryGuides.filter((guide) => guide.group === group.id);
        return items.length
          ? `<h2>${esc(group.title)}</h2><p>${esc(group.description)}</p>${libraryCards(items)}`
          : "";
      })
      .join("")}<p>${link("/library", "Browse all guides")} · ${link("/docs/assistant", "Assistant docs")} · ${link("/?assistant=open", "Open the assistant")}</p>`,
    type: "CollectionPage",
  },
);

for (const guide of libraryGuides) {
  const guideCollection = collectionForGroup(guide.group);
  const content = await readFile(
    `src/generated/content/library/content/${guide.slug}.md`,
    "utf8",
  );
  const sections = [...content.matchAll(/^## (.+)$/gm)];
  const body = renderToStaticMarkup(
    h(
      ReactMarkdown,
      {
        remarkPlugins: [remarkGfm],
        urlTransform: (url) => canonicalPublicPath(defaultUrlTransform(url)),
        components: {
          h2: ({ children }) =>
            h("h2", { id: headingId(String(children)) }, children),
        },
      },
      content,
    ),
  );
  const faq = guide.questions?.length
    ? guide.questions.map((question, index) => ({
        question,
        answer: guide.answers?.[index] || "",
      }))
    : null;
  const faqBody = faq
    ? `<h2>Common questions</h2>${faq
        .map(
          (item) =>
            `<section><h3>${esc(item.question)}</h3><p>${esc(item.answer)}</p></section>`,
        )
        .join("")}`
    : "";
  pages.push({
    path: libraryPath(guide.slug).replace(/\/$/, ""),
    title: guide.title,
    summary: guide.summary,
    body: `<nav aria-label="On this page">${sections.map((m) => link(`#${headingId(m[1])}`, m[1])).join(" · ")}</nav><article>${body}</article>${faqBody}<h2>Keep exploring</h2>${libraryCards(
      (guide.related || [])
        .map((slug) => libraryGuides.find((item) => item.slug === slug))
        .filter(Boolean)
        .slice(0, 3),
    )}<p>${link("/library", "Browse the library")} · ${link(guideCollection === "quantum-secure" ? "/docs/quantum" : "/docs/assistant", guideCollection === "quantum-secure" ? "Quantum readiness docs" : "Assistant docs")} · ${link("/?assistant=open", "Open the assistant")}</p>`,
    type: "TechArticle",
    faq,
    published: guide.published || guide.lastVerified,
    lastVerified: guide.lastVerified,
  });
}

const style = `<style id="nm-document-style">.nm-document h1{text-align:left}.nm-document nav{margin:1.5rem 0;line-height:2}.nm-document section{border-bottom:1px solid var(--nm-border);padding:1rem 0}.nm-document table{border-collapse:collapse;display:block;overflow:auto;max-width:100%}.nm-document th,.nm-document td{padding:.7rem;border:1px solid var(--nm-border);text-align:left}.nm-document pre{padding:1rem;background:var(--nm-paper);overflow:auto}.nm-document code{overflow-wrap:anywhere}.nm-document h2{margin-top:2rem}.nm-document{overflow-wrap:anywhere}</style>`;
for (const page of pages) {
  const title = `${page.title} | Quantum Network Monitor`;
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(
      /<meta name="description"[\s\S]*?>/,
      `<meta name="description" content="${esc(page.summary)}">`,
    )
    .replace(/<meta name="keywords"[\s\S]*?>/, "")
    .replace(/<noscript>[\s\S]*?<\/noscript>/, "");
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": site + "/#organization",
        name: "Ready for Quantum",
        alternateName: [
          "Quantum Network Monitor",
          "FreeNetworkMonitor",
          "Quantum Ready Monitor",
        ],
        url: site,
        logo: {
          "@type": "ImageObject",
          url: site + "/img/logo-square.jpg",
        },
        sameAs: [
          "https://www.linkedin.com/company/readyforquantum",
          "https://github.com/Mungert69/FreeNetworkMonitor",
          "https://uk.trustpilot.com/review/freenetworkmonitor.click",
        ],
      },
      {
        "@type": "WebSite",
        "@id": site + "/#website",
        url: site,
        name: "Ready for Quantum",
        publisher: { "@id": site + "/#organization" },
        inLanguage: "en",
      },
      {
        "@type": page.type || "WebPage",
        headline: page.title,
        name: page.title,
        description: page.summary,
        url: site + canonicalPublicPath(page.path),
        ...(page.type === "FAQPage"
          ? {
              mainEntity: faqItems.map((q) => ({
                "@type": "Question",
                name: q.question,
                acceptedAnswer: { "@type": "Answer", text: q.answer },
              })),
            }
          : {}),
        ...(page.type === "TechArticle"
          ? {
              author: { "@id": site + "/#organization" },
              publisher: { "@id": site + "/#organization" },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: site },
          ...(page.path.startsWith("/docs/")
            ? [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Guides",
                  item: site + "/docs/",
                },
              ]
            : page.path.startsWith("/library")
              ? [
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: "Library",
                    item: site + "/library/",
                  },
                  ...(page.path.startsWith("/library/quantum-secure/")
                    ? [
                        {
                          "@type": "ListItem",
                          position: 3,
                          name: "Quantum-secure",
                          item: site + "/library/quantum-secure/",
                        },
                      ]
                    : page.path.startsWith("/library/security-operations/")
                      ? [
                          {
                            "@type": "ListItem",
                            position: 3,
                            name: "Security operations",
                            item: site + "/library/security-operations/",
                          },
                        ]
                      : []),
                ]
              : articles.some((article) => article.path === page.path)
                ? [
                    {
                      "@type": "ListItem",
                      position: 2,
                      name: "Features",
                      item: site + "/features/",
                    },
                  ]
                : []),
          ...(page.path === "/" ? [] : [{
            "@type": "ListItem",
            position: page.path.startsWith("/docs/")
              ? 3
              : page.path.startsWith("/library/quantum-secure/") ||
                  page.path.startsWith("/library/security-operations/")
                ? 4
                : page.path.startsWith("/library")
                  ? 3
                  : articles.some((article) => article.path === page.path)
                    ? 3
                    : 2,
            name: page.title,
            item: site + canonicalPublicPath(page.path),
          }]),
        ],
      },
    ],
  };
  if (page.faq?.length) {
    data["@graph"].push({
      "@type": "FAQPage",
      mainEntity: page.faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    });
  }
  if (page.type === "TechArticle" && page.lastVerified) {
    const article = data["@graph"].find((node) => node["@type"] === "TechArticle");
    if (article) {
      article.datePublished = page.published || page.lastVerified;
      article.dateModified = page.lastVerified;
    }
  }
  html = html.replace(
    "</head>",
    `<meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="${esc(site + canonicalPublicPath(page.path))}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(page.summary)}"><meta property="og:url" content="${esc(site + canonicalPublicPath(page.path))}"><meta property="og:type" content="${page.type === "TechArticle" ? "article" : "website"}"><script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>${style}</head>`,
  );
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root"><main class="nm-document">${nav}<h1>${esc(page.title)}</h1><p>${esc(page.summary)}</p>${page.body}<footer>${nav}<p>${link("/privacypolicy.html", "Privacy")} · ${link("/security-compliance.html", "Security & Compliance")}</p></footer></main></div>`,
  );
  const directory = page.path === "/" ? "dist" : `dist${page.path}`;
  await mkdir(directory, { recursive: true });
  await writeFile(`${directory}/index.html`, html);
}
console.log(`Generated readable HTML, metadata and structured data for ${pages.length} public pages.`);

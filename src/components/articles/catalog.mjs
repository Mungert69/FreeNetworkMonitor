// Top-level public articles. Content lives in Markdown next to this catalogue.
export const articles = [
  {
    slug: "ai-network-monitoring",
    path: "/ai-network-monitoring",
    title:
      "AI network monitoring: what it does, what it doesn't, and how to verify it",
    summary:
      "AI network monitoring interprets monitoring data and helps diagnose faults. It does not replace reachability checks, metrics or alerting. Here is where it fits, what to verify and how to start.",
    published: "2026-12-13",
    lastVerified: "2026-12-13",
    related: [
      {
        href: "/features/",
        title: "Monitoring features",
        text: "See the checks, agents and workflows that produce the data.",
      },
      {
        href: "/docs/assistant/",
        title: "Use the AI assistant",
        text: "Understand experts, agent selection and returned results.",
      },
      {
        href: "/library/quantum-secure/evidence/",
        title: "Turn checks into evidence",
        text: "Record what a result proves and what it does not.",
      },
    ],
  },
];

export function findArticle(slug) {
  return articles.find((article) => article.slug === slug);
}

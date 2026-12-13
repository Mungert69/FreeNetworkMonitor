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
  {
    slug: "ai-network-monitoring-tools",
    path: "/ai-network-monitoring-tools",
    title: "AI network monitoring tools: how to compare them",
    summary:
      "Compare AI network monitoring tools on collection, agent placement, evidence, alerting and AI behaviour. Use a scorecard and a live test instead of a feature list.",
    published: "2026-12-13",
    lastVerified: "2026-12-13",
    related: [
      {
        href: "/ai-network-monitoring/",
        title: "What AI network monitoring does",
        text: "The pillar guide: what AI adds, what it cannot do and how to verify a claim.",
      },
      {
        href: "/docs/endpoints/",
        title: "Choose a monitoring check",
        text: "The checks a tool must be able to run before AI can explain them.",
      },
      {
        href: "/docs/platforms/",
        title: "Choose an agent",
        text: "Where checks run and which private networks they can reach.",
      },
    ],
  },
  {
    slug: "ai-server-monitoring",
    path: "/ai-server-monitoring",
    title: "AI server monitoring: what to collect and what AI adds",
    summary:
      "AI server monitoring explains the checks you already run against a server. Start with reachability, DNS, service response, TLS and local diagnostics, then use AI to correlate and suggest the next check.",
    published: "2026-12-13",
    lastVerified: "2026-12-13",
    related: [
      {
        href: "/ai-network-monitoring/",
        title: "What AI network monitoring does",
        text: "The boundary between collection, explanation and verification.",
      },
      {
        href: "/docs/endpoints/",
        title: "Choose a monitoring check",
        text: "ICMP, HTTP, DNS, SMTP, TLS, Nmap and custom checks.",
      },
      {
        href: "/docs/assistant/",
        title: "Use the AI assistant",
        text: "How the monitor expert reads host data and returns evidence.",
      },
    ],
  },
  {
    slug: "ai-infrastructure-monitoring",
    path: "/ai-infrastructure-monitoring",
    title: "AI infrastructure monitoring: where it fits",
    summary:
      "AI infrastructure monitoring connects network, compute, storage, cloud and identity signals. This product covers the network, service and TLS layer; it is not an APM or log platform. Here is where it fits and what to verify.",
    published: "2026-12-13",
    lastVerified: "2026-12-13",
    related: [
      {
        href: "/ai-network-monitoring/",
        title: "What AI network monitoring does",
        text: "The pillar guide and the evidence boundary.",
      },
      {
        href: "/ai-server-monitoring/",
        title: "AI server monitoring",
        text: "The host and service layer underneath the infrastructure view.",
      },
      {
        href: "/library/quantum-secure/evidence/",
        title: "Turn checks into evidence",
        text: "Record the target, agent, date, result and scope.",
      },
    ],
  },
];

export function findArticle(slug) {
  return articles.find((article) => article.slug === slug);
}

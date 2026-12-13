import { guides } from "../../generated/content/help-guides.mjs";
import { faqItems as generatedFaqItems } from "../../generated/content/help-faq.mjs";

export { guides };

// Customer-facing navigation. Content lives in Markdown; reuse these IDs in links.
export const groups = [
  {
    id: "start",
    title: "Start monitoring",
    description:
      "Your first monitor, the right agent and the checks that matter.",
    icon: "monitor",
  },
  {
    id: "observe",
    title: "Understand your readings",
    description: "Measurements, alerts, charts and reports in one place.",
    icon: "chart",
  },
  {
    id: "assist",
    title: "Work with the assistant",
    description: "Diagnostics, quantum checks and automation with guidance.",
    icon: "assistant",
  },
  {
    id: "manage",
    title: "Manage your setup",
    description: "Install, authorise and look after your agents and account.",
    icon: "agent",
  },
];

// FAQ-only grouping. Quantum questions sit between the assistant and setup
// groups without adding an empty guide category.
export const faqGroups = [
  ...groups.slice(0, 3),
  { id: "quantum", title: "Quantum-secure" },
  ...groups.slice(3),
];

export const faqItems = [...generatedFaqItems].sort(
  (a, b) =>
    faqGroups.findIndex((group) => group.id === a.group) -
    faqGroups.findIndex((group) => group.id === b.group),
);

export const downloads = {
  windowsAgent: "https://www.microsoft.com/store/apps/9P58PM1PM9TZ",
  windowsQuantum: "https://www.microsoft.com/store/apps/9NXT248W9NR6",
  androidAgent:
    "https://play.google.com/store/apps/details?id=click.freenetworkmonitor.networkmonitormaui",
  androidQuantum:
    "https://play.google.com/store/apps/details?id=click.freenetworkmonitor.quantumsecure",
  firmware:
    "https://github.com/Mungert69/NetworkMonitorProcessorAgentEmbedded/releases/latest",
  boardSetup:
    "https://github.com/Mungert69/NetworkMonitorProcessorAgentEmbedded/blob/main/docs/first-physical-board.md",
};

export function filterGuides(query, group = "all") {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return guides.filter(
    (guide) =>
      (group === "all" || guide.group === group) &&
      terms.every((term) =>
        `${guide.title} ${guide.summary} ${guide.tags} ${guide.platforms.join(" ")}`
          .toLowerCase()
          .includes(term),
      ),
  );
}

export function headingId(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

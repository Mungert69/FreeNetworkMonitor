import { libraryGuides } from "../../generated/content/library-guides.mjs";

export { libraryGuides };

// Main-domain quantum-secure library. Content lives in Markdown; this is the
// single source for navigation, prerender, sitemap and Apache aliases.
export const libraryGroups = [
  {
    id: "foundations",
    title: "Foundations",
    description: "The TLS and OpenSSL layer every service inherits.",
  },
  {
    id: "web-edge",
    title: "Web edge",
    description: "Web servers, CDNs and the origin hop.",
  },
  {
    id: "os-runtime",
    title: "OS and runtime",
    description: "Operating systems, libraries and language runtimes.",
  },
  {
    id: "data",
    title: "Data",
    description: "Databases, search and object storage.",
  },
  {
    id: "mail-identity",
    title: "Mail and identity",
    description: "Mail servers, directory services and SSH.",
  },
  {
    id: "network",
    title: "Network and VPN",
    description: "Tunnels, DNS and message brokers.",
  },
  {
    id: "automation",
    title: "Orchestration and CI",
    description: "Kubernetes, containers and build systems.",
  },
  {
    id: "endpoints",
    title: "Endpoints and IoT",
    description: "Clients, certificate stores and firmware.",
  },
];

export const libraryPath = (slug) => `/library/quantum-secure/${slug}/`;

export function findLibraryGuide(slug) {
  return libraryGuides.find((guide) => guide.slug === slug);
}

export function filterLibraryGuides(query, group = "all") {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return libraryGuides.filter(
    (guide) =>
      (group === "all" || guide.group === group) &&
      terms.every((term) =>
        `${guide.title} ${guide.summary} ${guide.tags} ${guide.platforms.join(" ")}`
          .toLowerCase()
          .includes(term),
      ),
  );
}

export function libraryGroup(groupId) {
  return libraryGroups.find((group) => group.id === groupId);
}

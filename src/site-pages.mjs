// Public React routes shared by the router and build-time sitemap generator.
// Keep private routes and redirects in app.jsx, outside this catalogue.
import { articles } from "./components/articles/catalog.mjs";

export const publicPaths = Object.freeze({
  home: "/",
  features: "/features",
  guides: "/docs",
  library: "/library",
  libraryQuantum: "/library/quantum-secure",
  librarySecurityOperations: "/library/security-operations",
  faq: "/faq",
  download: "/download",
  subscription: "/subscription",
});

const articleRoutes = articles.map(({ path }) => path.replace(/^\//, ""));
const articleAlternation = articleRoutes.length ? `${articleRoutes.join("|")}|` : "";
const publicPagePattern = new RegExp(
  `^(\\/(?:features|download|faq|subscription|${articleAlternation}library(?:\\/[a-z0-9-]+)*|docs(?:\\/[a-z0-9-]+)?))\\/?(?=[?#]|$)`,
  "i",
);

// Apache serves these generated pages as directories. Use the same trailing-slash
// URL in links, static metadata, runtime metadata and the sitemap.
export function canonicalPublicPath(value) {
  return value.replace(publicPagePattern, (_, path) => `${path.toLowerCase()}/`);
}

export function canonicalPublicUrl(value) {
  const url = new URL(value);
  url.pathname = canonicalPublicPath(url.pathname);
  return url.href;
}

import { articles } from "../../generated/content/articles.mjs";

export { articles };

// Top-level public articles. Content lives in Markdown next to this catalogue.
export function findArticle(slug) {
  return articles.find((article) => article.slug === slug);
}

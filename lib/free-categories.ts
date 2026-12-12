import config from "./free-categories.json";
import { publishedStaticProducts } from "./free-static.mjs";
import type { CatalogProduct } from "./catalog-seo";

export function freeCategories(products: CatalogProduct[], opened: string[]) {
  const published = publishedStaticProducts(products);
  return config.flatMap(c => {
    const items = published.filter(p => c.codes.includes(p.category.toUpperCase()));
    const complete = [c.name,c.h1,c.title,c.description,c.intro,c.keyword].every(s => s.trim());
    return complete && (c.established || opened.includes(c.slug) || items.length >= c.minimum)
      ? [{...c, items}] : [];
  });
}

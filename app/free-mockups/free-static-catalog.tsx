"use client";

import { stillCopy } from "@/lib/scene-copy";
import { staticExample } from "@/lib/static-example";
import { useMemo, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog-seo";
import { getMockupCategories, matchesMockupCategory } from "@/lib/mockup-categories";
import { publishedStaticProducts } from "@/lib/free-static.mjs";

export function FreeStaticCatalog({ products, singleCategory, links = [] }: { links?: {name:string;url:string}[]; singleCategory?: boolean; products: CatalogProduct[] }) {
  const [category, setCategory] = useState("");
  const published = useMemo(() => publishedStaticProducts(products), [products]);
  const categories = useMemo(() => getMockupCategories(published), [published]);
  const visible = category ? published.filter(product => matchesMockupCategory(product, category)) : published;
  return <section className="catalog shell" aria-label="Free static mockup catalog">
    {!singleCategory && (published.length > 0 || links.length > 0) && <div className="catalog-categories free-choices" aria-label="Filter free mockups by category">
      <button type="button" aria-pressed={!category} className={!category ? "selected" : ""} onClick={() => setCategory("")}>All</button>
      {categories.map(item => <button type="button" aria-pressed={category === item.slug} className={category === item.slug ? "selected" : ""} onClick={() => setCategory(item.slug)} key={item.slug}>{item.label}</button>)}
      {links.map(c => <a key={c.url} className="scene-link" href={c.url}>{c.name} →</a>)}
    </div>}
    {!published.length ? <div className="catalog-no-results"><h2>Free static mockups are on the way</h2><p>Each scene is hand-picked before it joins this collection.</p><a className="button secondary" href="/mockups/">Browse video mockups</a></div> : <div className="mockup-grid">{visible.map(product => {
      const example = staticExample(product);
      return <a className="mockup-card-link" href={`/free-mockups/${product.sku}/`} key={product.sku}><article className="mockup-card">
      <div className="mockup-card-image"><img src={example.small} srcSet={example.srcSet} sizes={example.srcSet ? "(max-width: 620px) calc(100vw - 30px), (max-width: 900px) 48vw, min(24vw, 280px)" : undefined} alt={example.alt} loading="lazy" decoding="async" width={400} height={400} /></div>
      <div className="mockup-card-body"><strong className="static-card-title">{stillCopy(product).name}</strong><div className="mockup-specs"><strong>Free</strong><div><span>2000 × 2000</span><span>Single PNG · No watermark</span></div></div></div>
    </article></a>;})}</div>}
  </section>;
}

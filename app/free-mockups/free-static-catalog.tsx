"use client";

import { useMemo, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog-seo";
import { getMockupCategories, matchesMockupCategory } from "@/lib/mockup-categories";
import { publishedStaticProducts } from "@/lib/free-static.mjs";

export function FreeStaticCatalog({ products }: { products: CatalogProduct[] }) {
  const [category, setCategory] = useState("");
  const published = useMemo(() => publishedStaticProducts(products), [products]);
  const categories = useMemo(() => getMockupCategories(published), [published]);
  const visible = category ? published.filter(product => matchesMockupCategory(product, category)) : published;
  return <section className="catalog shell" aria-label="Free static mockup catalog">
    {published.length > 0 && <div className="catalog-categories" aria-label="Filter free mockups by category">
      <button type="button" aria-pressed={!category} className={!category ? "selected" : ""} onClick={() => setCategory("")}>All</button>
      {categories.map(item => <button type="button" aria-pressed={category === item.slug} className={category === item.slug ? "selected" : ""} onClick={() => setCategory(item.slug)} key={item.slug}>{item.label}</button>)}
    </div>}
    {!published.length ? <div className="catalog-no-results"><h2>Free static mockups are on the way</h2><p>Each scene is hand-picked before it joins this collection.</p><a className="button secondary" href="/mockups/">Browse video mockups</a></div> : <div className="mockup-grid">{visible.map(product => <a className="mockup-card-link" href={`/free-mockups/${product.sku}/`} key={product.sku}><article className="mockup-card">
      <div className="mockup-card-image"><img src={`https://downloads.leemockups.com/${product.staticMockup!.thumbnailPath || product.staticMockup!.manifestPath.replace(/manifest\.json$/, "thumbnail.png")}?v=${encodeURIComponent(product.staticMockup!.assetVersion)}`} alt={product.name.replace(/Video Mockup/gi, "Static Mockup")} loading="lazy" decoding="async" width={400} height={400} /></div>
      <div className="mockup-card-body"><div className="mockup-specs"><strong>Free</strong><div><span>2000 × 2000</span><span>Single PNG · No watermark</span></div></div></div>
    </article></a>)}</div>}
  </section>;
}

import type { freeCategories } from "@/lib/free-categories";
import { FreeStaticCatalog } from "./free-static-catalog";
import { SiteNav } from "@/components/site-nav";
import { PolicyLinks } from "@/components/policy-links";

export function FreeCategory({category:c}:{category:ReturnType<typeof freeCategories>[number]}){
  return <main className="mockups-page free-static-page">
    <SiteNav current="free-mockups"/>
    <section className="free-static-heading shell">
      <a href="/free-mockups/">← Free Mockups</a>
      <h1>{c.h1}</h1>
      <p>{c.items.length ? c.intro : "No free scenes in this collection today. Explore the other free mockups below."}</p>
    </section>
    {c.items.length ? <FreeStaticCatalog products={c.items} singleCategory/> : <a className="shell" href="/free-mockups/">Explore free mockups →</a>}
    <footer className="shell"><PolicyLinks/></footer>
  </main>;
}

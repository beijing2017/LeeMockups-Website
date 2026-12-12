import { getSeoCatalog } from "@/lib/catalog-seo";
import { publishedStaticProducts } from "@/lib/free-static.mjs";
import { mockupCategorySlug } from "@/lib/mockup-categories";
import { FreeStaticCatalog } from "../free-static-catalog";
import { SiteNav } from "@/components/site-nav";
import { PolicyLinks } from "@/components/policy-links";
import { notFound } from "next/navigation";

export const metadata = {
  title: "Free T-Shirt Mockup Generator",
  description: "See your portrait print in a wood frame under leaf shadows. Download a free 2000 × 2000 PNG. No watermark or sign-up.",
  alternates: {canonical:"/free-mockups/apparel/"}
};
export default async function FreeShirts(){
  const shirts = publishedStaticProducts(await getSeoCatalog()).filter(p=>mockupCategorySlug(p)==="apparel");
  if(shirts.length<2) notFound();
  return <main className="mockups-page free-static-page">
    <SiteNav current="free-mockups"/>
    <section className="free-static-heading shell">
      <a href="/free-mockups/">← Free Mockups</a>
      <h1>Free T-Shirt Mockup Generator</h1>
      <p>Diagonal leaf shadows cross a pale wood portrait frame on a white wall. Preview a vertical print and check which details remain clear in the shade.</p>
    </section>
    <FreeStaticCatalog products={shirts} singleCategory/>
    <footer className="shell"><PolicyLinks/></footer>
  </main>;
}

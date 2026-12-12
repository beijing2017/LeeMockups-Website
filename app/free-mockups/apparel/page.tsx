import {social} from "@/lib/search-metadata";
import { getSeoCatalog } from "@/lib/catalog-seo";
import { publishedStaticProducts } from "@/lib/free-static.mjs";
import { mockupCategorySlug } from "@/lib/mockup-categories";
import { FreeStaticCatalog } from "../free-static-catalog";
import { SiteNav } from "@/components/site-nav";
import { PolicyLinks } from "@/components/policy-links";
import { notFound } from "next/navigation";

export const metadata = {
  title: "Free T-Shirt Mockup Generator",
  description: "Choose a floating T-shirt or a hanging tee. Upload your artwork, adjust the print and download a free 2000 × 2000 PNG.",
  ...social("Free T-Shirt Mockup Generator","Choose a floating T-shirt or a hanging tee. Upload your artwork, adjust the print and download a free 2000 × 2000 PNG.","/free-mockups/apparel/"),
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
      <p>Compare black and white tees, from a wide front view to deep fabric folds. Add your design and download a free PNG.</p>
    </section>
    <FreeStaticCatalog products={shirts} singleCategory/>
    <footer className="shell"><PolicyLinks/></footer>
  </main>;
}

import { freeCategories } from "@/lib/free-categories";
import {social} from "@/lib/search-metadata";
import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { PolicyLinks } from "@/components/policy-links";
import { getSeoCatalogData } from "@/lib/catalog-seo";
import { publishedStaticProducts } from "@/lib/free-static.mjs";
import { FreeStaticCatalog } from "./free-static-catalog";

export async function generateMetadata(): Promise<Metadata> {
  const { products } = await getSeoCatalogData();
  return {
    title: {absolute:"Free Mockups Online – T-Shirts and Picture Frames | LeeMockups"},
    description: "Choose a T-shirt or frame, add your design and download one 2000 × 2000 PNG without a watermark or sign-up.",
    ...social("Free Mockups Online – T-Shirts and Picture Frames | LeeMockups","Choose a T-shirt or frame, add your design and download one 2000 × 2000 PNG without a watermark or sign-up.","/free-mockups/"),
    alternates: { canonical: "/free-mockups/" },
    robots: { index: publishedStaticProducts(products).length > 0, follow: true },
  };
}

export default async function FreeMockupsPage() {
  const { products, opened } = await getSeoCatalogData();
  return <main className="mockups-page free-static-page"><SiteNav current="free-mockups" />
    <section className="free-static-heading shell"><span className="mockups-eyebrow">FREE STATIC MOCKUPS</span><h1>Free Static Mockups</h1><p>Choose a T-shirt or frame, add your design and download one 2000 × 2000 PNG without a watermark or sign-up.</p></section>
    <FreeStaticCatalog products={products} links={freeCategories(products,opened).map(({url,name})=>({url,name}))} />
    <footer className="shell"><a className="brand" href="/">LeeMockups</a><PolicyLinks /></footer>
  </main>;
}

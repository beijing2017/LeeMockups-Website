import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { PolicyLinks } from "@/components/policy-links";
import { getSeoCatalogData } from "@/lib/catalog-seo";
import { publishedStaticProducts } from "@/lib/free-static.mjs";
import { FreeStaticCatalog } from "./free-static-catalog";

export async function generateMetadata(): Promise<Metadata> {
  const { products } = await getSeoCatalogData();
  return {
    title: "Free Static Mockups – High-Resolution PNG Mockups",
    description: "Explore hand-picked free static mockups. Add your design and download one 2000 × 2000 PNG image with no watermark or registration.",
    alternates: { canonical: "/free-mockups/" },
    robots: { index: publishedStaticProducts(products).length > 0, follow: true },
  };
}

export default async function FreeMockupsPage() {
  const { products } = await getSeoCatalogData();
  return <main className="mockups-page free-static-page"><SiteNav current="free-mockups" />
    <section className="free-static-heading shell"><span className="mockups-eyebrow">FREE STATIC MOCKUPS</span><h1>Start with a free mockup.</h1><p>Hand-picked scenes for your designs. One 2000 × 2000 image, no watermark, no sign-up.</p></section>
    <FreeStaticCatalog products={products} />
    <footer className="shell"><a className="brand" href="/">LeeMockups</a><PolicyLinks /></footer>
  </main>;
}

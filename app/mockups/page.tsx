import {social} from "@/lib/search-metadata";
import type { Metadata } from "next";
import Image from "next/image";
import { SiteNav } from "@/components/site-nav";
import { MockupCatalog } from "./mockup-catalog";
import { PolicyLinks } from "@/components/policy-links";
import { getSeoCatalogData } from "@/lib/catalog-seo";

export const metadata: Metadata = {
  title: {absolute:"Video Mockups for T-Shirts, Mugs and Wall Art | LeeMockups"},
  description: "Choose a scene for your design. Each $4.99 video mockup gives you a 10-second MP4 and five matching 2000 × 2000 stills. Free demos are available.",
  ...social("Video Mockups for T-Shirts, Mugs and Wall Art | LeeMockups","Choose a scene for your design. Each $4.99 video mockup gives you a 10-second MP4 and five matching 2000 × 2000 stills. Free demos are available.","/mockups/"),
    alternates: { canonical: "/mockups/" },
};

export default async function MockupsPage() {
  const { products, homeFeaturedSkus } = await getSeoCatalogData();
  const seoSkus = products.map((product) => product.sku);
  return <main className="mockups-page mockups-all-page">
    <SiteNav current="mockups" />
    <section className="mockups-hero">
      <div className="shell mockups-hero-layout"><div className="mockups-hero-copy"><span className="mockups-eyebrow">LEEMOCKUPS COLLECTION</span><h1>Video Mockups for Your Store</h1><p>Choose a scene for your design. Each $4.99 video mockup gives you a 10-second MP4 and five matching 2000 × 2000 stills. Free demos are available.</p></div><div className="mockups-hero-art" aria-hidden="true"><Image src="/mockup-library-hero.png" width={1200} height={1200} alt="" priority /></div></div>
    </section>
    <MockupCatalog seoSkus={seoSkus} initialProducts={products} initialHomeFeaturedSkus={homeFeaturedSkus} />
    <section className="sales-channels shell" aria-labelledby="sales-channels-title">
      <div className="sales-channels-heading"><span className="mockups-eyebrow">BUILT FOR POD SELLERS</span><h2 id="sales-channels-title">For the places you sell</h2><p>Use your exported videos and still images to present products wherever you reach customers.</p></div>
      <div className="sales-channels-grid">
        <div><h3>Marketplaces</h3><p>Etsy and eBay product listings.</p></div>
        <div><h3>Your own store</h3><p>Shopify, WooCommerce, BigCommerce, Wix, and Squarespace storefronts.</p></div>
        <div><h3>Social promotion</h3><p>TikTok Shop, Instagram, and Pinterest content that points shoppers to your products.</p></div>
      </div>
      <p className="sales-channels-note">LeeMockups exports media files; it does not connect directly to these platforms. Check each channel’s current upload and content rules before publishing.</p>
    </section>
    <footer className="shell"><div className="brand"><Image src="/leemockups-symbol.png" width={34} height={34} alt="" /><span>LeeMockups</span></div><PolicyLinks /><span>© 2026 LeeMockups</span></footer>
  </main>;
}

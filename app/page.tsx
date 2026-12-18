import { HomeGenerator } from "@/components/home-generator";
import { publishedStaticProducts } from "@/lib/free-static.mjs";
import type { Metadata } from "next";
import Image from "next/image";
import { SiteNav } from "@/components/site-nav";
import { PolicyLinks } from "@/components/policy-links";
import { MockupCatalog } from "@/app/mockups/mockup-catalog";
import { getSeoCatalogData } from "@/lib/catalog-seo";
import { siteUrl } from "@/lib/site-url";
import { featuredGuideSlugs, guideBySlug } from "@/lib/guides";
import { MockupUpdates } from "@/components/mockup-updates";

const homeTitle = "Free Mockup & Video Mockup Generator | LeeMockups";
const homeDescription = "Create professional product mockups online. Upload your designs to T-shirt, mug and frame mockups, download free images, or create stunning video mockups.";

export const metadata: Metadata = {
  title: { absolute: homeTitle },
  description: homeDescription,
  alternates: { canonical: "/" },
  openGraph: { title: homeTitle, description: homeDescription, url: "/", images: [{ url: "/leemockups-social-2026.png", width: 1622, height: 970, alt: "LeeMockups video mockups for mugs, shirts, and frames" }] },
  twitter: { card: "summary_large_image", title: homeTitle, description: homeDescription, images: ["/leemockups-social-2026.png"] },
};

export default async function Home() {
  const { products, homeFeaturedSkus } = await getSeoCatalogData();
  const seoSkus = products.map((product) => product.sku);
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'LeeMockups',
    description: homeDescription,
    url: `${siteUrl}/`,
  };

  return <main className="home-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    <div className="home-showcase">
      <SiteNav />
      <h1 className="generator-title" id="top">Free Mockup &amp; <em>Video Mockup Generator</em></h1>
      <HomeGenerator scenes={publishedStaticProducts(products)} />
      <section className="home-library" id="library">
        <div className="shell home-guides-heading video-heading">
          <div>
            <h2>Bring your designs to life</h2>
            <p>Get a 10-second MP4 and 5 high-resolution images for $4.99. No subscription required.</p>
          </div>
          <a href="/mockups/">View all video mockups <span aria-hidden="true">→</span></a>
        </div>
        <MockupCatalog seoSkus={seoSkus} initialProducts={products} initialHomeFeaturedSkus={homeFeaturedSkus} previewLimit={4} />
      </section>
    </div>

    <MockupUpdates skus={seoSkus} />

    <section className="home-guides shell" aria-labelledby="home-guides-title">
      <div className="home-guides-heading">
        <h2 id="home-guides-title">Mockup guides</h2>
        <a href="/guides/">View all guides <span aria-hidden="true">→</span></a>
      </div>
      <div className="home-guides-grid">{featuredGuideSlugs.slice(0, 3).map((slug) => { const guide = guideBySlug(slug); return guide && <a className="home-guide-card" href={`/guides/${slug}/`} key={slug}><span>{guide.category}</span><h3>{guide.title}</h3><strong>Read guide <span aria-hidden="true">→</span></strong></a>; })}</div>
    </section>

    <footer className="shell"><div className="brand"><Image src="/leemockups-symbol.png" width={34} height={34} alt="" /><span>LeeMockups</span></div><PolicyLinks /><span>© 2026 LeeMockups</span></footer>
  </main>;
}



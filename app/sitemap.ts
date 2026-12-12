import type { MetadataRoute } from 'next';
import { getSeoCatalogData, productUrl } from '@/lib/catalog-seo';
import { freeCategories } from "@/lib/free-categories";
import { getMockupCategories } from '@/lib/mockup-categories';
import { siteUrl as base } from '@/lib/site-url';
import { staticExample } from '@/lib/static-example';
import { guides } from '@/lib/guides';
import { publishedStaticProducts } from '@/lib/free-static.mjs';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const {products, opened, pageDates} = await getSeoCatalogData();
  const dates = {...pageDates};
  for (const p of products) {
    dates["/mockup/"+p.sku+"/"] = p.seoUpdatedAt || p.publishedAt || "";
    const s = p.staticMockup;
    dates["/free-mockups/"+p.sku+"/"] = s?.seoUpdatedAt || s?.publishedAt || "";
  }
  const staticProducts = publishedStaticProducts(products);
  const categoryPages = getMockupCategories(products).map(({ slug }) => ({
    url: `${base}/mockups/${slug}/`, changeFrequency: 'weekly' as const, priority: 0.7,
  }));
  const productPages = products.map((product) => ({
    url: productUrl(product.sku), changeFrequency: 'weekly' as const, priority: 0.7,
  }));
  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/about/`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/guides/`, changeFrequency: 'monthly', priority: 0.7 },
    ...guides.map(({ slug }) => ({ url: `${base}/guides/${slug}/`, changeFrequency: 'monthly' as const, priority: 0.65 })),
    { url: `${base}/help/`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/mockups/`, changeFrequency: 'weekly', priority: 0.8 },
    ...categoryPages,
    ...productPages,
    ...(staticProducts.length ? [{ url: `${base}/free-mockups/`, changeFrequency: 'weekly' as const, priority: 0.8 }] : []),
    ...freeCategories(products, opened).filter(c=>c.items.length>0).map(c => ({url:base+c.url})),
    ...staticProducts.map(product => ({ images:[new URL(staticExample(product).large,base).href], url: `${base}/free-mockups/${product.sku}/`, changeFrequency: 'weekly' as const, priority: 0.7 })),
    { url: `${base}/terms/`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${base}/privacy/`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${base}/refunds/`, changeFrequency: 'yearly', priority: 0.4 },
  ];
  return pages.map(page => {
    const date = dates[new URL(page.url).pathname];
    return date && Number.isFinite(Date.parse(date)) && Date.parse(date) <= Date.now()
      ? {...page, lastModified: new Date(date)} : page;
  });
}



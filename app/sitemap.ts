import type { MetadataRoute } from 'next';
import { getSeoCatalog, productUrl } from '@/lib/catalog-seo';
import { mockupCategorySlug, getMockupCategories } from '@/lib/mockup-categories';
import { siteUrl as base } from '@/lib/site-url';
import { staticExample } from '@/lib/static-example';
import { guides } from '@/lib/guides';
import { publishedStaticProducts } from '@/lib/free-static.mjs';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getSeoCatalog();
  const staticProducts = publishedStaticProducts(products);
  const categoryPages = getMockupCategories(products).map(({ slug }) => ({
    url: `${base}/mockups/${slug}/`, changeFrequency: 'weekly' as const, priority: 0.7,
  }));
  const productPages = products.map((product) => ({
    url: productUrl(product.sku), changeFrequency: 'weekly' as const, priority: 0.7,
  }));
  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/about/`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/guides/`, changeFrequency: 'monthly', priority: 0.7 },
    ...guides.map(({ slug }) => ({ url: `${base}/guides/${slug}/`, changeFrequency: 'monthly' as const, priority: 0.65 })),
    { url: `${base}/help/`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/mockups/`, changeFrequency: 'weekly', priority: 0.8 },
    ...categoryPages,
    ...productPages,
    ...(staticProducts.length ? [{ url: `${base}/free-mockups/`, changeFrequency: 'weekly' as const, priority: 0.8 }] : []),
    ...(staticProducts.filter(p=>mockupCategorySlug(p)==="apparel").length>=2 ? [{url:base+"/free-mockups/apparel/"}] : []),
    ...staticProducts.map(product => ({ images:[new URL(staticExample(product).large,base).href], url: `${base}/free-mockups/${product.sku}/`, changeFrequency: 'weekly' as const, priority: 0.7 })),
    { url: `${base}/terms/`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${base}/privacy/`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${base}/refunds/`, changeFrequency: 'yearly', priority: 0.4 },
  ];
}



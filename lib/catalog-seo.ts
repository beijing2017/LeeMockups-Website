import { presentVideo } from "./scene-copy";
import { siteUrl } from "@/lib/site-url";

export const catalogAssetBase = "https://downloads.leemockups.com";

export type CatalogProduct = {
  publisherName?: boolean; publisherDescription?: boolean;
  publishedAt?: string; seoUpdatedAt?: string;
  sku: string;
  name: string;
  description: string;
  category: string;
  categoryName?: string;
  thumbnailPath: string;
  previewPath: string;
  gallery?: { type: "image" | "video"; path: string; alt?: string }[];
  purchaseProvider?: string;
  providerProductId?: string;
  purchaseUrl?: string;
  deliveryUrl?: string;
  etsyUrl?: string;
  priceUsd?: number;
  resolution?: string;
  durationSeconds?: number;
  isFree?: boolean;
  previewPublishedAt?: string;
  staticMockup?: { publishedAt?: string; seoUpdatedAt?: string; seo?: {name:string;title:string;meta:string;h1:string;description:string;alt:string;assetVersion:string}; status: string; frame: number; assetVersion: string; manifestPath: string; thumbnailPath?: string; previewPath?: string; width: number; height: number; format: string; watermark: boolean };
  sampleUrl?: string;
  supportedPlatforms?: string;
  includedFiles?: string[];
  keywords?: string[];
  assetVersion?: string;
};

type SeoCatalog = { opened: string[]; pageDates: Record<string,string>; products: CatalogProduct[]; homeFeaturedSkus: string[] };
let catalogPromise: Promise<SeoCatalog> | undefined;

export function getSeoCatalogData(): Promise<SeoCatalog> {
  catalogPromise ??= (process.env.NODE_ENV === "production"
    ? import("node:fs/promises").then(({ readFile }) => readFile(process.env.SEO_LOCAL_SNAPSHOT || `${process.cwd()}/.catalog-build.json`, "utf8")).then(JSON.parse)
    : fetch(`${catalogAssetBase}/catalog/products.json?seo-build=${Date.now()}`, { cache: "force-cache" }).then(async (response) => {
      if (!response.ok) throw new Error(`Product catalog returned ${response.status}`);
      return response.json();
    })).then((catalog) => {
    if (!Array.isArray(catalog?.products)) throw new Error("Invalid product catalog");
    const products = catalog.products.filter((product: CatalogProduct) =>
      /^LM-VM-[A-Z]{3}-\d{3}$/.test(product.sku) &&
      Boolean(product.name && product.thumbnailPath && product.previewPath)
    ).map((product: CatalogProduct) => presentVideo({ ...product, assetVersion: catalog.updatedAt }));
    const homeFeaturedSkus = Array.isArray(catalog.homeFeaturedSkus)
      ? [...new Set<string>(catalog.homeFeaturedSkus.filter((sku: unknown): sku is string => typeof sku === "string"))].slice(0, 8)
      : [];
    return { products, homeFeaturedSkus, opened: catalog.freeCategories || [], pageDates: catalog.pageDates || {} };
  });
  return catalogPromise;
}

export async function getSeoCatalog(): Promise<CatalogProduct[]> {
  return (await getSeoCatalogData()).products;
}

export function productUrl(sku: string): string {
  return `${siteUrl}/mockup/${encodeURIComponent(sku)}/`;
}

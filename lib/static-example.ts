import type { CatalogProduct } from "./catalog-seo";
import examples from "./example-alt.json";

// Never carry the previous image over to a different approved frame.
export function staticExample(product: CatalogProduct) {
  const s = product.staticMockup!;
  const key = product.sku + "-" + s.assetVersion;
  const alt = s.seo && s.seo.assetVersion===s.assetVersion ? s.seo.alt : undefined;
  const local = (examples as Record<string,string>)[key];
  if (local) {
    const small = "/examples/"+key+"-640.webp";
    const large = "/examples/"+key+"-1200.webp";
    return {alt:alt || local, small, large, srcSet:small+" 640w, "+large+" 1200w"};
  }
  const root = "https://downloads.leemockups.com/static-mockups/"+product.sku+"/"+s.assetVersion+"/";
  const small = root + (s.thumbnailPath?.endsWith(".webp") ? "thumbnail.webp" : "thumbnail.png");
  return {alt: alt || product.name.replace(/Video Mockup/gi,"Static Mockup"), small,
    large: s.previewPath?.endsWith("/preview.webp") ? root+"preview.webp" : small};
}

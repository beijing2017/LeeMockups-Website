import type { CatalogProduct } from "./catalog-seo";
import copy from "./scene-copy.json";

export function videoCopy(product:CatalogProduct) {
  const c = copy.video[product.sku as keyof typeof copy.video];
  if (!c || c.demo !== !!product.isFree) return undefined;
  // Keep curated copy until the corresponding field is explicitly edited.
  return {...c, name: product.publisherName ? product.name : c.name,
    description: product.publisherDescription ? product.description : c.description,
    meta: product.publisherDescription ? product.description : c.meta};
}
export function presentVideo(product:CatalogProduct) {
  const c = videoCopy(product);
  return c ? {...product,name:c.name,description:c.description} : product;
}
export function stillCopy(product:CatalogProduct) {
  const s = product.staticMockup!;
  if(s.seo && s.seo.assetVersion===s.assetVersion)return s.seo;
  const key = product.sku+"-"+s.assetVersion;
  const name = "Free "+product.name.replace(/Video (Mockup|Demo)/gi,"Mockup");
  return copy.still[key as keyof typeof copy.still] ?? {
    name, h1:name,title:name+" | LeeMockups",alt:name,
    meta:"Add your artwork to "+name+" and download a free 2000 × 2000 PNG.",
    description:"One high-resolution PNG. No watermark or sign-up."
  };
}

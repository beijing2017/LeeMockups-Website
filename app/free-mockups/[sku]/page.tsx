import type { Metadata } from "next";
import { stillCopy } from "@/lib/scene-copy";
import { notFound } from "next/navigation";
import { SiteNav } from "@/components/site-nav";
import { PolicyLinks } from "@/components/policy-links";
import { StaticMockupEditor } from "@/components/static-mockup-editor";
import { getSeoCatalog } from "@/lib/catalog-seo";
import { publishedStaticProducts } from "@/lib/free-static.mjs";

export const dynamicParams = false;
export async function generateStaticParams() {
 const products = publishedStaticProducts(await getSeoCatalog());
 // Static export requires one parameter even before the first publication.
 // This reserved value renders notFound(), has no indexable content or sitemap entry.
 return products.length ? products.map(product => ({sku:product.sku})) : [{sku:'__unpublished'}];
}
export async function generateMetadata({params}:{params:Promise<{sku:string}>}):Promise<Metadata>{
 const {sku}=await params;const product=publishedStaticProducts(await getSeoCatalog()).find(p=>p.sku===sku);
 if(!product)return {title:'Mockup unavailable',robots:{index:false,follow:true}};
 const copy=stillCopy(product);
 return {title:{absolute:copy.title},description:copy.meta,alternates:{canonical:`/free-mockups/${sku}/`}};
}
export default async function FreeMockupPage({params}:{params:Promise<{sku:string}>}){
 const {sku}=await params;const product=publishedStaticProducts(await getSeoCatalog()).find(p=>p.sku===sku);if(!product)notFound();
 return <main className="free-static-detail"><SiteNav current="free-mockups"/><header className="shell static-detail-heading"><a href="/free-mockups/">← Free Mockups</a><h1>{stillCopy(product).h1}</h1><p>{stillCopy(product).description}</p></header><StaticMockupEditor product={product}/><footer className="shell"><a className="brand" href="/">LeeMockups</a><PolicyLinks/></footer></main>;
}

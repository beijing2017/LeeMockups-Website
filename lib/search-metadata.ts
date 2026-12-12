import { siteUrl } from "./site-url";
export function social(title:string,description:string,path:string,image="/leemockups-social-2026.png"){
  const url=new URL(path,siteUrl).href;
  const images=[new URL(image,siteUrl).href];
  return {openGraph:{url,title,description,images},twitter:{card:"summary_large_image" as const,title,description,images}};
}
export function crumbs(section:string,path:string,title:string,page:string){
  return {"@context":"https://schema.org","@type":"BreadcrumbList",
    itemListElement:[["LeeMockups","/"],[section,path],[title,page]].map(([name,item],i)=>({
      "@type":"ListItem",name,position:i+1,item:new URL(item,siteUrl).href
    }))};
}
export const ld=(value:unknown)=>JSON.stringify(value).replaceAll("<","\\u003c");

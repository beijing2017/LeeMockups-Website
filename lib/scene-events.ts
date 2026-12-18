import { useEffect, useRef } from "react";
import type { CatalogProduct } from "./catalog-seo";
import { trackingAllowed } from "./analytics-consent";
import { trackEvent } from "./marketing-attribution";

const key = "lm-static-origin";
type Source = { origin_static_sku?: string; entry_path_type:string };

function remember(sku:string,target="") {
  if (!trackingAllowed()) return;
  try { sessionStorage.setItem(key,JSON.stringify({sku,target,at:Date.now()})); } catch {}
}

export function checkoutSource(sku:string):Source {
  if (!trackingAllowed()) return {entry_path_type:"unknown"};
  try {
    const origin=JSON.parse(sessionStorage.getItem(key)||"null");
    if (origin && /^LM-VM-[A-Z]{3}-\d{3}$/.test(origin.sku) &&
        Date.now()>=origin.at && Date.now()-origin.at<1800000) {
      return {origin_static_sku:origin.sku,entry_path_type:origin.target!==sku?"assisted":
        origin.sku===sku?"static_same":"static_cross"};
    }
    return {entry_path_type:"video_only"};
  } catch { return {entry_path_type:"unknown"}; }
}

export function useSceneEvents(product:CatalogProduct|undefined,staticPage=false,deferView=false) {
  const seen=useRef(new Set<string>());
  const sku=product?.sku;
  const variant=staticPage?"static_free":product?.isFree?"video_demo":"video_paid";
  const price=variant==="video_paid"?product?.priceUsd:0;
  useEffect(()=>{
    function view(){
      if(deferView||!sku||!trackingAllowed())return;
      const id="view:"+sku+variant;
      if(seen.current.has(id))return;
      if(staticPage)remember(sku);
      seen.current.add(id);
      trackEvent("view_item",{sku,item_variant:variant,currency:"USD",value:price,
        ...(staticPage ? {entry_path_type:"static_view"} : checkoutSource(sku)),items:[{item_id:sku,item_variant:variant,price,quantity:1}]});
    }
    view();
    window.addEventListener("leemockups-consent",view);
    return ()=>window.removeEventListener("leemockups-consent",view);
  },[sku,variant,price,staticPage,deferView]);
  function event(name:string,extra:Record<string,unknown>={},group=""){
    if(!sku||!trackingAllowed())return;
    const id=[sku,name,group].join(":");
    trackEvent(name,{sku,mode:staticPage?"static":"video",...checkoutSource(sku),
      first_in_view:seen.current.has(id)?0:1,...extra});
    seen.current.add(id);
  }
  function upgrade(entry_point:string,target=product){
    if(!sku||!target||target.isFree)return;
    remember(sku,target.sku);
    event("click_video_upgrade",{entry_point,sku:target.sku,origin_static_sku:sku,
      entry_path_type:target.sku===sku?"static_same":"static_cross",destination_type:"video_paid"},target.sku);
  }
  function preview(){
    if(!sku)return;
    const origin=checkoutSource(sku).origin_static_sku;
    event("video_preview",{destination_type:product?.isFree?"video_demo":"video_paid",
      scene_relation:!origin?"direct":origin===sku?"same":"other"});
  }
  return {event,upgrade,preview};
}

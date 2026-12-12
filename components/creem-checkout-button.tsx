"use client";


import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { trackingAllowed } from "@/lib/analytics-consent";
import { checkoutSource } from "@/lib/scene-events";
import { readAnalyticsIdentifiers, readAttribution, trackEvent } from "@/lib/marketing-attribution";
import { openPurchasedComposer } from "@/lib/browser-composer";

type DownloadItem={sku:string;name:string;url:string};
type PurchaseRecord={transactionId:string;claimToken:string;email?:string};
const checkoutApi="https://downloads.leemockups.com/creem/checkout";
const redeemApi="https://downloads.leemockups.com/commerce/redeem";

function randomToken(){
  const bytes=new Uint8Array(32);crypto.getRandomValues(bytes);
  return Array.from(bytes,(value)=>value.toString(16).padStart(2,"0")).join("");
}

export function CreemCheckoutButton({sku,price}:{sku:string;price?:number}){
  const [opening,setOpening]=useState(false),[checking,setChecking]=useState(true),[error,setError]=useState(""),[downloads,setDownloads]=useState<DownloadItem[]>([]);
  const downloadLock=useRef(false);
  const storageKey=`leemockups-purchase:${sku}`;
  useEffect(()=>{
    // Browsers can restore this mounted page from the back-forward cache after checkout.
    const resetOpening=()=>setOpening(false);
    window.addEventListener("pageshow",resetOpening);
    return()=>window.removeEventListener("pageshow",resetOpening);
  },[]);
  async function redeem(record:PurchaseRecord,retries=0){
    for(let attempt=0;attempt<=retries;attempt++){
      const response=await fetch(redeemApi,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({provider:"CREEM",...record})});
      const body=await response.json();
      if(response.ok){setDownloads(body.downloads||[]);setError("");return body.downloads as DownloadItem[]}
      if(body.code!=="PAYMENT_PENDING"||attempt===retries)throw new Error(body.error||"We could not verify this purchase.");
      await new Promise((resolve)=>setTimeout(resolve,1500*(attempt+1)));
    }
    return [] as DownloadItem[];
  }
  useEffect(()=>{
    const params=new URLSearchParams(window.location.search);
    const returnedCheckout=params.getAll("checkout_id").find((value)=>/^ch_[A-Za-z\d]+$/.test(value))||"";
    const purchaseRaw=localStorage.getItem(`${storageKey}:pending`);
    let matchingPending:{claimToken:string;checkoutId:string}|null=null;
    try{
      const pending=purchaseRaw?JSON.parse(purchaseRaw) as {claimToken?:string;checkoutId?:string}:null;
      if(pending?.checkoutId===returnedCheckout&&/^[a-f\d]{64}$/.test(pending.claimToken||"")) matchingPending=pending as {claimToken:string;checkoutId:string};
    }catch{localStorage.removeItem(`${storageKey}:pending`)}
    if(params.get("payment")==="success"&&returnedCheckout&&!matchingPending){
      setError("Payment received. This checkout was opened in another browser. Verify it with your checkout email to access your mockup.");
      setChecking(false);
      return;
    }
    if(params.get("payment")==="success"&&returnedCheckout&&matchingPending){
      try{
        const record:PurchaseRecord={transactionId:returnedCheckout,claimToken:matchingPending.claimToken};
        localStorage.setItem(storageKey,JSON.stringify(record));localStorage.removeItem(`${storageKey}:pending`);
        redeem(record,8).catch((reason)=>setError(reason instanceof Error?reason.message:"Payment received. Download verification is still processing.")).finally(()=>setChecking(false));
        return;
      }catch{localStorage.removeItem(`${storageKey}:pending`)}
    }
    const saved=localStorage.getItem(storageKey);
    if(!saved){setChecking(false);return}
    try{redeem(JSON.parse(saved)).catch(()=>localStorage.removeItem(storageKey)).finally(()=>setChecking(false))}
    catch{localStorage.removeItem(storageKey);setChecking(false)}
  },[storageKey,sku]);
  async function openCheckout(){
    setOpening(true);setError("");
    try{
      const claimToken=randomToken();localStorage.setItem(`${storageKey}:pending`,JSON.stringify({claimToken}));
      const source=checkoutSource(sku);
      const analytics=await readAnalyticsIdentifiers().catch(()=>({consent:"denied",reason:"identifier_read_failed"}));
      const response=await fetch(checkoutApi,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({sku,claimToken,attribution:readAttribution(),analytics:trackingAllowed()?{...analytics,...source}:{consent:"denied"}})});
      const body=await response.json();
      if(!response.ok||!body.checkoutUrl)throw new Error(body.error||"Checkout could not open.");
      const checkoutId=new URL(body.checkoutUrl).pathname.match(/\/(ch_[A-Za-z\d]+)\/?$/)?.[1];
      if(checkoutId)localStorage.setItem(`${storageKey}:pending`,JSON.stringify({claimToken,checkoutId}));
      trackEvent("begin_checkout",{...source,sku,currency:"USD",value:price,items:[{item_id:sku,item_variant:"video_paid",quantity:1,price}]});window.location.assign(body.checkoutUrl);
    }catch(reason){localStorage.removeItem(`${storageKey}:pending`);setError(reason instanceof Error?reason.message:"Checkout could not open. Please try again.");setOpening(false)}
  }
  async function beginCreate(item:DownloadItem){
    if(downloadLock.current)return;
    downloadLock.current=true;setError("");
    try{
      const record=JSON.parse(localStorage.getItem(storageKey)||"null") as PurchaseRecord|null;
      if(!record)throw new Error("Purchase access could not be verified. Visit Help for Creem order assistance.");
      const fresh=await redeem(record);
      openPurchasedComposer(fresh.find((entry)=>entry.sku===item.sku)||item);
    }
    catch(reason){setError(reason instanceof Error?reason.message:"The generator could not open.")}
    finally{downloadLock.current=false}
  }
  if(downloads.length)return <><div className="purchase-downloads purchased">{downloads.map((item)=><button className="button primary purchase-primary purchased" type="button" key={item.sku} onClick={()=>beginCreate(item)}><Play size={17}/>Create video online</button>)}</div>{error&&<small className="checkout-error" role="alert">{error}</small>}</>;
  const returnedCheckout=typeof window!=="undefined"?new URLSearchParams(window.location.search).get("checkout_id"):null;
  const crossBrowserReturn=error.startsWith("Payment received. This checkout was opened in another browser.")&&returnedCheckout;
  return <>{crossBrowserReturn?<a className="button primary purchase-primary" href={`/order-download/?checkout_id=${encodeURIComponent(returnedCheckout)}`}>Verify purchase</a>:checking?<button className="button primary purchase-primary" disabled>Checking purchase…</button>:<button className="button primary purchase-primary" type="button" onClick={openCheckout} disabled={opening}>{opening?"Opening checkout…":"Buy now"}</button>}{error&&<small className="checkout-error" role="alert">{error}</small>}</>;
}


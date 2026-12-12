import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import ts from "typescript";
import {buildGa4Purchase,checkoutAnalyticsMetadata} from "../cloudflare/ga4-purchase.mjs";

test("free funnel retains repeat activity and carries only consented source into paid order",()=>{
 const code=ts.transpileModule(readFileSync("lib/scene-events.ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
 const events=[],storage=new Map(),api={},ref={current:new Set()};
 let allowed=true;
 const bindings={trackingAllowed:()=>allowed,useEffect:f=>f(),useRef:()=>ref,
   trackEvent:(name,params)=>events.push({name,...params})};
 new Function("exports","require","window","sessionStorage",code)(api,()=>bindings,{addEventListener(){}},{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)});
 const sku="LM-VM-SHI-002",product={sku,priceUsd:4.99};
 const scene=api.useSceneEvents(product,true);
 api.useSceneEvents({...product},true);
 assert.equal(events.length,1);
 assert.equal(events[0].value,0);
 scene.event("design_upload");
 for(let i=0;i<2;i++){scene.event("free_download",{design_source:"user"},"1");scene.preview()}
 assert.deepEqual(events.filter(x=>x.name==="free_download").map(x=>x.first_in_view),[1,0]);
 assert.deepEqual(events.filter(x=>x.name==="video_preview").map(x=>x.first_in_view),[1,0]);
 scene.upgrade("tab");
 const metadata=checkoutAnalyticsMetadata({consent:"granted",clientId:"123.123",...api.checkoutSource(sku)});
 const sale=buildGa4Purchase({mode:"live",id:"ch_fake",status:"completed",metadata,order:{id:"ord_fake",amount_paid:499,status:"paid",currency:"USD"}},sku);
 assert.equal(sale.events[0].params.entry_path_type,"static_same");
 assert.equal(api.checkoutSource("LM-VM-MUG-001").entry_path_type,"assisted");
 const demo=api.useSceneEvents({sku:"LM-VM-SHI-001",isFree:true},true);
 demo.upgrade("tab");demo.preview();
 assert.equal(events.at(-1).destination_type,"video_demo");
 assert.equal(events.filter(x=>x.name==="click_video_upgrade").length,1);
 allowed=false;scene.preview();assert.equal(api.checkoutSource(sku).entry_path_type,"unknown");
});

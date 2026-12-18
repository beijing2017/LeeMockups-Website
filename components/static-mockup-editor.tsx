"use client";
import { useEffect, useRef, useState } from "react";
import { staticExample } from "@/lib/static-example";
import Link from "next/link";
import type { CatalogProduct } from "@/lib/catalog-seo";
import { useSceneEvents } from "@/lib/scene-events";
import { PurchaseAction } from "@/components/purchase-action";
import { resolveCommerce } from "@/lib/commerce";
import { isPublishedStatic } from "@/lib/free-static.mjs";
import { validateStaticManifest, validateStaticMesh } from "@/lib/static-manifest.mjs";

type Transform={centerU:number;centerV:number;scaleX:number;scaleY:number};
type Controller={apply:(file:Blob)=>Promise<void>;download:()=>Promise<void>;dispose:()=>void};
export function StaticMockupEditor({ product,alternative,home }: { home?:{engaged:boolean;file?:File;remember:(file:File)=>void}; product:CatalogProduct;alternative?:CatalogProduct }) {

 const assetBase=process.env.NEXT_PUBLIC_STATIC_ASSET_BASE || 'https://downloads.leemockups.com';
 const base=`${assetBase}/${product.staticMockup!.manifestPath.replace(/manifest\.json$/,'')}`;
 const design=useRef(0);
 const [mode,setMode]=useState<'static'|'video'>('static'),[ready,setReady]=useState(false),[working,setWorking]=useState(false),[message,setMessage]=useState('Loading your static mockup…'),[filename,setFilename]=useState('');
 const [active,activate]=useState(!home||!!home.file);
 const events=useSceneEvents(product,true,!!home&&!home.engaged&&!active&&mode==='static');
 const pending=useRef(home?.file);
 const saveOnLoad=useRef(false);
 const host=useRef<HTMLDivElement>(null),uv=useRef<HTMLCanvasElement>(null),hint=useRef<HTMLParagraphElement>(null),controller=useRef<Controller|null>(null);
 const [loadedAssets,setLoadedAssets]=useState(0),[loadError,setLoadError]=useState(false),[attempt,setAttempt]=useState(0);
 useEffect(()=>{if(!active)return;setReady(false);setLoadedAssets(0);setLoadError(false);setMessage('Loading your static mockup…');let completed=0;let disposed=false;const abort=new AbortController();let clean=()=>{};
 async function load(){try{
 if(!isPublishedStatic(product))throw Error('This static mockup is unavailable.');
 const get=async(path:string)=>{const r=await fetch(base+path,{signal:abort.signal});if(!r.ok)throw Error('The mockup could not load. Please refresh to try again.');const bytes=await r.arrayBuffer();if(!disposed)setLoadedAssets(++completed);return new Response(bytes,{headers:r.headers});};
 const manifest=validateStaticManifest(await(await get('manifest.json')).json(),product);
 const mesh=validateStaticMesh(await(await get('mesh.bin')).arrayBuffer(),manifest.vertexCount);
 const layers=await Promise.all(['black.png','white.png','base.png'].map(async name=>createImageBitmap(await(await get(name)).blob())));
 if(layers.some(layer=>layer.width!==2000||layer.height!==2000)){layers.forEach(layer=>layer.close());throw Error('The static mockup layers have invalid dimensions.');}
 const [{createGpuRenderer},{createUvEditor,editorYToUvV}]=await Promise.all([import('../public/composer/gpu-backface.js'),import('../public/composer/uv-editor-v4.mjs')]);
 if(disposed){layers.forEach(layer=>layer.close());return;}
 let draw:ReturnType<typeof createGpuRenderer>|undefined,canvas:HTMLCanvasElement|undefined,applying=false;
 const editor=createUvEditor({canvas:uv.current!,hint:hint.current!,onChange:(t:Transform)=>{if(draw){draw.setDesignTransform(t.centerU,editorYToUvV(t.centerV),t.scaleX,t.scaleY);draw(mesh,layers)}}});
 editor.setSlot(manifest.slot.recommendedWidth,manifest.slot.recommendedHeight);editor.setMesh(mesh);
 function release(){canvas?.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();draw=undefined;canvas?.remove();}
 async function apply(file:Blob){if(applying)throw Error('Please wait for your design to finish loading.');applying=true;let bitmap:ImageBitmap|undefined;try{bitmap=await createImageBitmap(file);if(disposed){bitmap.close();return;}if(bitmap.width>16384||bitmap.height>16384||bitmap.width*bitmap.height>64000000)throw Error('Please use an image under 64 megapixels.');const art=document.createElement('canvas');art.width=manifest.slot.recommendedWidth;art.height=manifest.slot.recommendedHeight;const context=art.getContext('2d')!;const scale=Math.min(art.width/bitmap.width,art.height/bitmap.height);const w=bitmap.width*scale,h=bitmap.height*scale;context.drawImage(bitmap,(art.width-w)/2,(art.height-h)/2,w,h);release();canvas=document.createElement('canvas');canvas.width=canvas.height=2000;canvas.setAttribute('aria-label','Your static mockup preview');host.current!.append(canvas);draw=createGpuRenderer(canvas,context.getImageData(0,0,art.width,art.height));draw.setCullBackfaces(manifest.renderer?.cullBackfaces);draw.setSeamFade(manifest.renderer?.seamFadeWidth||0);draw.setDesignEdgeBleed(manifest.renderer?.designEdgeBleed||0);editor.setArtwork(bitmap);bitmap=undefined;draw(mesh,layers);}finally{bitmap?.close();applying=false;}}
 clean=()=>{editor.dispose();release();layers.forEach(layer=>layer.close())};
 controller.current={apply,dispose:clean,download:async()=>{if(!canvas||applying)throw Error('Please wait for the preview.');const blob=await new Promise<Blob>((resolve,reject)=>canvas!.toBlob(value=>value?resolve(value):reject(Error('Your image could not be saved. Please try again.')),'image/png'));if(disposed)return;const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`LeeMockups-${product.sku}-static.png`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);events.event('free_download',{design_source:design.current?'user':'default',asset_version:product.staticMockup!.assetVersion},String(design.current));}};
 const initial=pending.current;
 if(initial) {
   try { await apply(initial); } catch { pending.current=undefined; throw Error('Unable to open artwork. Retry with the sample.'); }
   if(disposed)return;
   setFilename(initial.name);design.current++;
   if(initial!==home?.file){home?.remember(initial);events.event('design_upload',{design_source:'user'});}
 } else {const logo=await get('default-design.png');await apply(await logo.blob());}
 if(!disposed&&saveOnLoad.current){saveOnLoad.current=false;await controller.current?.download();}if(!disposed){setReady(true);setMessage('Your image is ready. Add your design or download the preview.');}
 }catch(error){if(!disposed){clean();controller.current=null;setLoadError(true);setMessage(error instanceof Error?error.message:'The mockup could not load.');}}}
 void load();return()=>{disposed=true;abort.abort();controller.current=null;clean()};},[product,attempt,active]);
 const example=staticExample(product);
 const commerce=resolveCommerce(product);
 async function upload(file?:File){if(!file||working)return;if(!['image/png','image/jpeg'].includes(file.type)||file.size>20*1024*1024){setMessage('Choose a PNG or JPG smaller than 20 MB.');return;}if(!active){pending.current=file;activate(true);return;}if(!controller.current)return;setWorking(true);try{await controller.current.apply(file);home?.remember(file);setFilename(file.name);setMessage('Your design is ready to download.');design.current++;events.event('design_upload',{design_source:'user'});}catch(error){setMessage(error instanceof Error?error.message:'The image could not load.');}finally{setWorking(false);}}
 return <section className="static-editor shell"><div className="static-editor-tabs" role="group" aria-label="Mockup format"><button type="button" aria-pressed={mode==='static'} onClick={()=>setMode('static')}>Static · Free</button><button type="button" aria-pressed={mode==='video'} onClick={()=>{setMode('video');if(mode!=='video')events.upgrade('static_detail_tab')}}>Video · {product.isFree?'Free demo':'$4.99'}</button><Link className="scene-link" onClick={()=>events.upgrade("static_detail_link")} href={`/mockup/${product.sku}/`}>Video details →</Link></div>
 <div className="static-editor-layout"><section className="static-preview-panel"><div hidden={mode!=='static'} className="static-preview-stage"><div ref={host} className="static-render-output" style={{visibility:ready?'visible':'hidden'}} aria-busy={!ready}/>{!ready&&!loadError&&<img className="scene-example" width={1200} height={1200} fetchPriority="high" src={example.large} alt={example.alt}/>}{loadError&&<div className="static-loading-overlay"><div className="static-loading-card" role="alert"><strong>Preview could not load</strong><p>{message}</p><button type="button" className="button primary" onClick={()=>setAttempt(value=>value+1)}>Try again</button></div></div>}</div>{mode==='video'&&<video src={`https://downloads.leemockups.com/${product.previewPath}`} controls playsInline preload="metadata" poster={`https://downloads.leemockups.com/${product.thumbnailPath}`} onPlaying={events.preview}/>}<p className="static-editor-status" role="status" hidden={mode==='static'&&!ready}>{mode==='static'?message:'Prepared video preview. Your uploaded design is kept when you return to Static.'}</p></section>
 <aside className="static-controls"><h2>{mode==='static'?home?'Your design':'Create your free image':'Bring your design to life'}</h2><div hidden={mode!=='static'}><label className="static-upload"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M12 16V4m-5 5 5-5 5 5M5 16v4h14v-4"/></svg><span>{!active||ready||loadError?"Choose a PNG or JPG":"Preparing editor · "+loadedAssets+"/6"}</span><span className="static-upload-caption">Click to upload your design</span><input aria-label="Choose a PNG or JPG" type="file" accept="image/png,image/jpeg" disabled={(active&&!ready)||working} onChange={e=>void upload(e.target.files?.[0])}/></label><small>{filename||'Your artwork stays in this browser.'}</small>{!active&&<div className="sample-art" data-dark={/black/i.test(product.name)}>
   <img src={base+'default-design.png'} alt="Sample artwork used in this mockup" />
 </div>}<section hidden={!active} className="static-placement"><strong>Artwork placement</strong><canvas ref={uv} width="512" height="512" aria-label="Artwork placement"/><p ref={hint}/></section><button type="button" className="button primary" disabled={(active&&!ready)||working} onClick={async()=>{if(!active){saveOnLoad.current=true;activate(true);return;}setWorking(true);try{await controller.current?.download();setMessage('Your PNG is ready. Check your browser downloads.');}catch(error){setMessage(error instanceof Error?error.message:'Download failed.');}finally{setWorking(false);}}}>{working?'Preparing…':'Download free PNG'}</button><p>2000 × 2000 · No watermark · No sign-up</p></div>
 {mode==='video'&&<><p>10-second MP4 + five matching 2000 × 2000 still images.</p>{!product.isFree&&<p>One-time payment for this scene. No subscription.</p>}{product.isFree?<Link className="button primary" href={`/composer/?sku=${product.sku}`}>Try the free video demo</Link>:<PurchaseAction price={product.priceUsd} provider={commerce.provider} providerProductId={product.providerProductId} purchaseUrl={commerce.purchaseUrl} sku={product.sku}/>}{alternative&&<p><Link href={`/mockup/${alternative.sku}/`} onClick={()=>events.upgrade("related",alternative)}>Explore {alternative.name} · ${alternative.priceUsd}</Link></p>}<small>The video preview uses the sample artwork. Your static design remains available in this page.</small></>}
 </aside></div></section>;
}

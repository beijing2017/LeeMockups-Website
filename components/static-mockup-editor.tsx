"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { CatalogProduct } from "@/lib/catalog-seo";
import { trackEvent } from "@/lib/marketing-attribution";
import { PurchaseAction } from "@/components/purchase-action";
import { resolveCommerce } from "@/lib/commerce";
import { isPublishedStatic } from "@/lib/free-static.mjs";
import { validateStaticManifest, validateStaticMesh } from "@/lib/static-manifest.mjs";

type Transform={centerU:number;centerV:number;scaleX:number;scaleY:number};
type Controller={apply:(file:Blob)=>Promise<void>;download:()=>Promise<void>;dispose:()=>void};
export function StaticMockupEditor({ product }: { product:CatalogProduct }) {
 const host=useRef<HTMLDivElement>(null),uv=useRef<HTMLCanvasElement>(null),hint=useRef<HTMLParagraphElement>(null),controller=useRef<Controller|null>(null);
 const [mode,setMode]=useState<'static'|'video'>('static'),[ready,setReady]=useState(false),[working,setWorking]=useState(false),[message,setMessage]=useState('Loading your static mockup…'),[filename,setFilename]=useState('');
 useEffect(()=>{let disposed=false;const abort=new AbortController();let clean=()=>{};
 async function load(){try{
 if(!isPublishedStatic(product))throw Error('This static mockup is unavailable.');
 const assetBase=process.env.NEXT_PUBLIC_STATIC_ASSET_BASE || 'https://downloads.leemockups.com';
 const base=`${assetBase}/${product.staticMockup!.manifestPath.replace(/manifest\.json$/,'')}`;
 const get=async(path:string)=>{const r=await fetch(base+path,{signal:abort.signal});if(!r.ok)throw Error('The mockup could not load. Please refresh to try again.');return r;};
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
 controller.current={apply,dispose:clean,download:async()=>{if(!canvas||applying)throw Error('Please wait for the preview.');const blob=await new Promise<Blob>((resolve,reject)=>canvas!.toBlob(value=>value?resolve(value):reject(Error('Your image could not be saved. Please try again.')),'image/png'));if(disposed)return;const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`LeeMockups-${product.sku}-static.png`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);trackEvent('free_download',{sku:product.sku,mode:'static',asset_version:product.staticMockup!.assetVersion});}};
 const logo=await get('default-design.png');await apply(await logo.blob());if(!disposed){setReady(true);setMessage('Your image is ready. Add your design or download the preview.');}
 }catch(error){if(!disposed){clean();setMessage(error instanceof Error?error.message:'The mockup could not load.');}}}
 void load();return()=>{disposed=true;abort.abort();controller.current=null;clean()};},[product]);
 const commerce=resolveCommerce(product);
 async function upload(file?:File){if(!file||!controller.current||working)return;if(!['image/png','image/jpeg'].includes(file.type)||file.size>20*1024*1024){setMessage('Choose a PNG or JPG smaller than 20 MB.');return;}setWorking(true);try{await controller.current.apply(file);setFilename(file.name);setMessage('Your design is ready to download.');trackEvent('design_upload',{sku:product.sku,mode:'static'});}catch(error){setMessage(error instanceof Error?error.message:'The image could not load.');}finally{setWorking(false);}}
 return <section className="static-editor shell"><div className="static-editor-tabs" role="group" aria-label="Mockup format"><button type="button" aria-pressed={mode==='static'} onClick={()=>setMode('static')}>Static · Free</button><button type="button" aria-pressed={mode==='video'} onClick={()=>{setMode('video');trackEvent('click_video_upgrade',{sku:product.sku,entry_point:'static_detail_tab'})}}>Video · {product.isFree?'Free demo':'$4.99'}</button></div>
 <div className="static-editor-layout"><section className="static-preview-panel"><div hidden={mode!=='static'} ref={host} className="static-render-output" aria-busy={!ready}/>{mode==='video'&&<video src={`https://downloads.leemockups.com/${product.previewPath}`} controls playsInline preload="metadata" poster={`https://downloads.leemockups.com/${product.thumbnailPath}`} onPlay={()=>trackEvent('video_preview',{sku:product.sku,entry_point:'static_detail'})}/>}<p className="static-editor-status" role="status">{mode==='static'?message:'Prepared video preview. Your uploaded design is kept when you return to Static.'}</p></section>
 <aside className="static-controls"><h2>{mode==='static'?'Create your free image':'Bring your design to life'}</h2><div hidden={mode!=='static'}><label className="static-upload">Choose a PNG or JPG<input type="file" accept="image/png,image/jpeg" disabled={!ready||working} onChange={e=>void upload(e.target.files?.[0])}/></label><small>{filename||'Your artwork stays in this browser.'}</small><section className="static-placement"><strong>Artwork placement</strong><canvas ref={uv} width="512" height="512" aria-label="Artwork placement"/><p ref={hint}/></section><button type="button" className="button primary" disabled={!ready||working} onClick={async()=>{setWorking(true);try{await controller.current?.download();setMessage('Your PNG is ready. Check your browser downloads.');}catch(error){setMessage(error instanceof Error?error.message:'Download failed.');}finally{setWorking(false);}}}>{working?'Preparing…':'Download free PNG'}</button><p>2000 × 2000 · No watermark · No sign-up</p></div>
 {mode==='video'&&<><p>10-second MP4 + five matching 2000 × 2000 still images.</p><p>One-time payment for this scene. No subscription.</p>{product.isFree?<Link className="button primary" href={`/composer/?sku=${product.sku}`}>Try the free video demo</Link>:<PurchaseAction provider={commerce.provider} providerProductId={product.providerProductId} purchaseUrl={commerce.purchaseUrl} sku={product.sku}/>}<p><Link href={`/mockup/${product.sku}/`}>Full video mockup details →</Link></p><small>The video preview uses the sample artwork. Your static design remains available in this page.</small></>}
 </aside></div></section>;
}

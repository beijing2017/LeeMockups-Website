// Offline verification. Run after Next export with the matching public catalog.
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {publishedStaticProducts} from '../lib/free-static.mjs';
const read = f => readFileSync(f,'utf8');
const catalog = JSON.parse(read(process.env.SEO_LOCAL_SNAPSHOT || '.catalog-build.json'));
const xml=read('out/sitemap.xml');
const paths=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
const seen=new Set();
const published=publishedStaticProducts(catalog.products);
for(const path of paths){
  assert(!seen.has(path),path);
  seen.add(path);
  const html=read('out'+path+'index.html');
  assert.equal(html.match(/<h1\b/g)?.length,1,path);
  assert(html.includes('<title>') && html.includes('name="description"'),path);
  const canonical=html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert(canonical && new URL(canonical).pathname===path,path);
  assert(html.includes('property="og:title"')&&html.includes('name="twitter:card"'),path);
  for(const match of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs))JSON.parse(match[1]);
}
assert.deepEqual(paths.filter(s=>s.startsWith('/free-mockups/LM-')).sort(),
  published.map(p=>'/free-mockups/'+p.sku+'/').sort());
for(const {sku} of published){
  const path='/free-mockups/'+sku+'/',video='/mockup/'+sku+'/';
  const html=read('out'+path+'index.html');
  assert(html.includes('href="'+video+'"')&&read('out'+video+'index.html').includes('href="'+path+'"'),sku);
  const img=html.match(/<img [^>]*class="scene-example"[^>]*>/)?.[0];
  assert(img && /alt="[^"]+"/.test(img),sku);
  const src=img.match(/src="([^"]+)"/)[1];
  if(src.startsWith('/'))assert(existsSync('out'+src),sku);
  assert(xml.includes(src),sku);
}
console.log(paths.length,'canonical pages,',published.length,'published image and video pairs');

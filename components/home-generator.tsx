"use client";
import { useState } from "react";
import type { CatalogProduct } from "@/lib/catalog-seo";
import { staticExample } from "@/lib/static-example";
import { StaticMockupEditor } from "@/components/static-mockup-editor";
import "./home-generator.css";

export function HomeGenerator({ scenes }: { scenes: CatalogProduct[] }) {
  const [scene, select] = useState(scenes.find(p => p.sku.endsWith("SHI-002")) ?? scenes[0]);
  const [engaged, engage] = useState(false);
  const [category, filter] = useState("");
  const [file, remember] = useState<File>();
  if (!scene) return null;
  const visible = scenes.filter(p => !category || p.category === category);
  const labels: Record<string,string> = { SHI:"T-Shirt", FRA:"Frame", MUG:"Mug" };
  return <div className="home-generator">
    <aside className="scene-library">
      <strong>Mockups <small>({visible.length})</small></strong>
      <div className="scene-filters">{["", ...new Set(scenes.map(p=>p.category))].map(key =>
        <button key={key} aria-pressed={category===key} onClick={()=>filter(key)}>
          {key ? labels[key] || scenes.find(p=>p.category===key)?.categoryName || key : "All"}
        </button>)}</div>
      <div className="scene-grid">{visible.map(p=>{
        const image=staticExample(p);
        return <a href={`/free-mockups/${p.sku}/`} key={p.sku} aria-current={p===scene}
          onClick={e=>{if (!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();engage(true);select(p)}}}>
          <img src={image.small} alt={image.alt} loading="lazy" width="180" height="180"/>
        </a>
      })}</div>
    </aside>
    <StaticMockupEditor key={scene.sku} product={scene} home={{file,remember,engaged}}/>
  </div>
}

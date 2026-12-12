import type { CatalogProduct } from './catalog-seo';
export type StaticManifest={version:number;sku:string;frame:number;output:{width:number;height:number};slot:{recommendedWidth:number;recommendedHeight:number};vertexCount:number;renderer:{cullBackfaces?:boolean;seamFadeWidth?:number;designEdgeBleed?:number};layers:string[]};
export function validateStaticManifest(manifest:unknown,product:CatalogProduct):StaticManifest;
export function validateStaticMesh(buffer:ArrayBuffer,vertexCount:number):Float32Array;

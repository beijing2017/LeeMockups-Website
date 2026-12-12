export function validateStaticManifest(manifest,product){
 const scene=product.staticMockup;
 if(manifest?.version!==1||manifest.sku!==product.sku||manifest.frame!==scene.frame||manifest.output?.width!==2000||manifest.output?.height!==2000||manifest.meshEncoding!=='f32-xy-depth-uv'||!Number.isInteger(manifest.vertexCount)||manifest.vertexCount<3||manifest.vertexCount>300000||manifest.vertexCount%3!==0||JSON.stringify(manifest.layers)!==JSON.stringify(['black.png','white.png','base.png'])||!Number.isInteger(manifest.slot?.recommendedWidth)||!Number.isInteger(manifest.slot?.recommendedHeight)||manifest.slot.recommendedWidth<1||manifest.slot.recommendedHeight<1||manifest.slot.recommendedWidth>8192||manifest.slot.recommendedHeight>8192)throw Error('This static mockup is unavailable. Please try another scene.');
 return manifest;
}
export function validateStaticMesh(buffer,vertexCount){if(buffer.byteLength!==vertexCount*20)throw Error('The static design mapping is incomplete.');const mesh=new Float32Array(buffer);if(mesh.some(v=>!Number.isFinite(v)))throw Error('The static design mapping is invalid.');return mesh;}

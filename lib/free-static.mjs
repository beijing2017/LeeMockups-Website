// Static publication is independent of legacy free video demos.
export function isPublishedStatic(product) {
  const value = product?.staticMockup;
  if (!value || value.status !== 'published' || !/^LM-VM-[A-Z]{3}-\d{3}$/.test(product.sku || '')) return false;
  if (!Number.isInteger(value.frame) || value.frame < 1 || value.frame > 300 || !/^[a-f0-9]{24}$/.test(value.assetVersion || '')) return false;
  return value.manifestPath === `static-mockups/${product.sku}/${value.assetVersion}/manifest.json` && value.width === 2000 && value.height === 2000 && value.format === 'PNG' && value.watermark === false;
}
export function publishedStaticProducts(products) { return products.filter(isPublishedStatic); }

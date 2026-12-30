import overrides from './catalog-product-videos.json' with { type: 'json' };

// Attach reviewed media to an existing imported card without replacing the
// product, moving its chunk, or changing commercial/image/identity fields.
export function attachCatalogProductVideos(product) {
  const override = overrides.find(item => item.id === String(product.id));
  if (!override) return product;
  if (product.handle !== override.handle || product.sku !== override.sku) {
    throw new Error(`Product video identity changed for ${override.id}`);
  }
  if (JSON.stringify(product.catalogVideos) === JSON.stringify(override.catalogVideos)) return product;
  return { ...product, catalogVideos: override.catalogVideos.map(video => ({ ...video })) };
}

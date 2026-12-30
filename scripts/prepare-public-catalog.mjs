import assert from 'node:assert/strict';
import fs from 'node:fs';
import { applyOwnerCatalogSales } from './catalog-owner-sales.mjs';
import { applyOwnerCatalogProducts } from './catalog-owner-products.mjs';
import { applySupplierCatalogProducts } from './catalog-supplier-products.mjs';
import { createCategorySearchIndexes } from './lib/catalog-category-indexes.mjs';
import { reconcileCatalogImageManifest } from './lib/catalog-image-manifest.mjs';
import path from 'node:path';
import { applyApprovedCatalogPrices } from './catalog-approved-prices.mjs';
import { correctEngineTaxonomy } from '../shared/catalog-engine-taxonomy.mjs';
import { applyCatalogCategoryCorrections, neutralizeUnverifiedTurbo } from './catalog-category-corrections.mjs';
import { attachCatalogProductVideos } from '../shared/catalog-product-videos.mjs';

const catalogDir = path.resolve(process.env.CATALOG_DIR || 'client/public/catalog-data');
const manifestPath = path.join(catalogDir, 'manifest.json');

if (!fs.existsSync(manifestPath)) {
  throw new Error('Catalog manifest is missing. Run the catalogue import first.');
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const approvedPrices = applyApprovedCatalogPrices(catalogDir);
applyOwnerCatalogSales(catalogDir);
const ownerProducts = applyOwnerCatalogProducts(catalogDir);
const supplierProducts = applySupplierCatalogProducts(catalogDir);
// Correct this price and identity before regenerating category and image indexes.
applyCatalogCategoryCorrections(catalogDir, neutralizeUnverifiedTurbo);
const categoryCorrections = applyCatalogCategoryCorrections(catalogDir);
applyCatalogCategoryCorrections(catalogDir, correctEngineTaxonomy);
const productVideos = applyCatalogCategoryCorrections(catalogDir, attachCatalogProductVideos);

// Owner decision: quote only for the OMS 315 public card. Apply after all
// catalogue overlays and before category indexes are generated from the index.
const quoteOnly = {
  id: '8852473184418',
  handle: 'hydraulic-motor-oms315-151f0506-oms315151f0506-for-danfoss',
  sku: 'CME-HP01501',
};
const quoteOnlyFiles = fs.readdirSync(catalogDir)
  .filter(file => /^(products-\d+|search-index(?:-\d+)?)\.json$/.test(file));
for (const file of quoteOnlyFiles) {
  const filePath = path.join(catalogDir, file);
  const rows = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const product = rows.find(row => String(row.id) === quoteOnly.id || row.handle === quoteOnly.handle);
  if (!product) continue;
  assert.equal(String(product.id), quoteOnly.id, 'Quote-only OMS 315 must keep its product ID');
  assert.equal(product.handle, quoteOnly.handle, 'Quote-only OMS 315 must keep its handle');
  assert.equal(product.sku, quoteOnly.sku, 'Quote-only OMS 315 must keep its SKU');
  product.minPriceKzt = null;
  product.maxPriceKzt = null;
  for (const variant of product.variants ?? []) variant.priceKzt = null;
  fs.writeFileSync(filePath, JSON.stringify(rows));
}
const catalogImages = reconcileCatalogImageManifest(catalogDir);
const preparedManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const categoryIndexes = createCategorySearchIndexes({
  catalogDir,
  indexFile: preparedManifest.indexFile || 'search-index.json',
});
const privateFiles = [
  manifest.catalogAuditFile,
  manifest.pumpAuditFile,
  manifest.strictCategoryAuditFile,
  manifest.controllerAuditFile,
  manifest.monitorAuditFile,
  manifest.wiringHarnessAuditFile,
].filter(Boolean);

for (const fileName of privateFiles) {
  const filePath = path.join(catalogDir, fileName);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
}

const cacheSuffix = '-oms315-quote-only';
const dataVersion = preparedManifest.dataVersion || preparedManifest.importedAt;
const publicManifest = {
  importedAt: preparedManifest.importedAt,
  dataVersion: dataVersion.endsWith(cacheSuffix) ? dataVersion : `${dataVersion}${cacheSuffix}`,
  productCount: preparedManifest.productCount,
  pageSize: preparedManifest.pageSize,
  chunkCount: preparedManifest.chunkCount,
  currency: preparedManifest.currency,
  indexFile: preparedManifest.indexFile,
  categorySummaryFile: preparedManifest.categorySummaryFile,
  categoryIndexFiles: categoryIndexes.files,
  imageBaseUrl: preparedManifest.imageBaseUrl,
  imageManifestFile: preparedManifest.imageManifestFile,
  imageOwnership: preparedManifest.imageOwnership,
  mirroredImageCount: preparedManifest.mirroredImageCount,
  mirroredProductCount: preparedManifest.mirroredProductCount,
  imagePolicy: preparedManifest.imagePolicy,
};

fs.writeFileSync(manifestPath, JSON.stringify(publicManifest));
console.log(JSON.stringify({ prepared: true, approvedPrices, ownerProducts, supplierProducts, categoryCorrections, productVideos, catalogImages, categoryIndexes: { categories: Object.keys(categoryIndexes.files).length, totalBytes: categoryIndexes.totalBytes }, removedPrivateFiles: privateFiles, manifestFields: Object.keys(publicManifest) }, null, 2));

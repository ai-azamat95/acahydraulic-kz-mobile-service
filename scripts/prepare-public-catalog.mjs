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
import { applyCatalogCategoryCorrections, neutralizeUnverifiedTurbo, correctIsuzu6HK1Title } from './catalog-category-corrections.mjs';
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
applyCatalogCategoryCorrections(catalogDir, correctIsuzu6HK1Title);
const productVideos = applyCatalogCategoryCorrections(catalogDir, attachCatalogProductVideos);

// Owner-approved public quote-only cards. Preserve source/internal prices and
// apply after overlays, before category indexes. The existing snapshot updater
// also hashes the effective public data, invalidating previously priced caches.
const quoteOnlyProducts = [
  {
    id: '8852473184418',
    handle: 'hydraulic-motor-oms315-151f0506-oms315151f0506-for-danfoss',
    sku: 'CME-HP01501',
  },
  {
    id: '7101005103266',
    handle: '236-0962-10r-7224-diesel-fuel-injectors-for-c-9-engine',
    sku: 'PYQ-00005-03',
  },
];
const quoteOnlyPrices = applyCatalogCategoryCorrections(catalogDir, product => {
  const quoteOnly = quoteOnlyProducts.find(item => String(product.id) === item.id || product.handle === item.handle);
  if (!quoteOnly) return product;
  assert.equal(String(product.id), quoteOnly.id, 'Quote-only product must keep its ID');
  assert.equal(product.handle, quoteOnly.handle, 'Quote-only product must keep its handle');
  assert.equal(product.sku, quoteOnly.sku, 'Quote-only product must keep its SKU');
  if (product.minPriceKzt === null && product.maxPriceKzt === null && (product.variants ?? []).every(variant => variant.priceKzt === null)) return product;
  return {
    ...product,
    minPriceKzt: null,
    maxPriceKzt: null,
    ...(product.variants ? { variants: product.variants.map(variant => ({ ...variant, priceKzt: null })) } : {}),
  };
});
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
console.log(JSON.stringify({ prepared: true, approvedPrices, ownerProducts, supplierProducts, categoryCorrections, productVideos, quoteOnlyPrices, catalogImages, categoryIndexes: { categories: Object.keys(categoryIndexes.files).length, totalBytes: categoryIndexes.totalBytes }, removedPrivateFiles: privateFiles, manifestFields: Object.keys(publicManifest) }, null, 2));

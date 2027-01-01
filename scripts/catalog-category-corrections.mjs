import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { correctCatalogProductCategories } from '../shared/catalog-category-corrections.mjs';

// Apply after the existing price/owner/supplier preparation. Only taxonomy
// fields change; preserve every identity, price, image and commercial field.
export function applyCatalogCategoryCorrections(catalogDir, correctProduct = correctCatalogProductCategories) {
  const manifestPath = path.join(catalogDir, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const products = [];
  const changedIds = [];
  const write = (file, data) => fs.writeFileSync(path.join(catalogDir, file), JSON.stringify(data));
  const correctRows = (rows, collect = false) => {
    let changed = false;
    const corrected = rows.map(product => {
      const next = correctProduct(product);
      if (next !== product) {
        changed = true;
        if (collect) changedIds.push(String(product.id));
      }
      return next;
    });
    return { corrected, changed };
  };

  for (let page = 1; page <= manifest.chunkCount; page += 1) {
    const suffix = String(page).padStart(3, '0');
    const file = `products-${suffix}.json`;
    const result = correctRows(JSON.parse(fs.readFileSync(path.join(catalogDir, file), 'utf8')), true);
    products.push(...result.corrected);
    if (result.changed) write(file, result.corrected);
    const index = `search-index-${suffix}.json`;
    const indexResult = correctRows(JSON.parse(fs.readFileSync(path.join(catalogDir, index), 'utf8')));
    if (indexResult.changed) write(index, indexResult.corrected);
  }
  const indexFile = manifest.indexFile || 'search-index.json';
  const indexResult = correctRows(JSON.parse(fs.readFileSync(path.join(catalogDir, indexFile), 'utf8')));
  if (indexResult.changed) write(indexFile, indexResult.corrected);

  if (changedIds.length) {
    const summaryFile = manifest.categorySummaryFile || 'category-summary.json';
    const oldSummary = JSON.parse(fs.readFileSync(path.join(catalogDir, summaryFile), 'utf8'));
    const summary = Object.fromEntries(Object.entries(oldSummary).map(([id, value]) => [id, { ...value, count: 0, imageUrl: null }]));
    for (const product of products) {
      for (const category of new Set(product.categories?.length ? product.categories : [product.category])) {
        const item = summary[category] ||= { count: 0, imageUrl: null };
        item.count += 1;
        item.imageUrl ||= product.imageUrl || null;
        if (product.imageUrl && product.imageUrl === oldSummary[category]?.imageUrl) item.imageUrl = product.imageUrl;
      }
    }
    write(summaryFile, summary);
    write('manifest.json', { ...manifest,
      dataVersion: `catalog-${createHash('sha256').update(JSON.stringify(products)).digest('hex').slice(0, 16)}` });
  }
  return { changed: changedIds.length, ids: changedIds };
}

const unresolvedTurbo = {
  id: '7101316694178',
  handle: 'cat-c13-turbo-turbocharger-247-2963',
  sku: 'TB-321020-01',
};

export function neutralizeUnverifiedTurbo(product) {
  if (String(product.id) !== unresolvedTurbo.id || product.handle !== unresolvedTurbo.handle || product.sku !== unresolvedTurbo.sku) {
    return product;
  }
  const neutral = {
    ...product,
    title: `Турбокомпрессор по шильдику · ${unresolvedTurbo.sku}`,
    fitment: null,
    tags: ['Turbocharger'],
    minPriceKzt: null,
    maxPriceKzt: null,
    available: false,
    imageUrl: null,
    catalogPriceNote: 'Номер детали, производителя и возможность поставки уточним по фото шильдика.',
    catalogQualityNote: 'Для подбора пришлите фото шильдика турбокомпрессора и серийный номер двигателя.',
    catalogModifiedOn: '2026-12-03',
    ...(product.gallery ? { gallery: [] } : {}),
    ...(product.variants ? { variants: product.variants.map(variant => ({
      id: variant.id,
      sku: unresolvedTurbo.sku,
      title: '',
      options: [],
      available: false,
      priceKzt: null,
    })) } : {}),
  };
  for (const key of ['brand', 'mpn', 'catalogTitle', 'catalogDescription', 'catalogImageCaption',
    'catalogSupplement', 'catalogVideos', 'ownerEvidence', 'ownerSale', 'ownerProduct',
    'ownerCase', 'ownerInventory', 'approvedSale']) delete neutral[key];
  return neutral;
}

/** Correct an erroneous displacement in the legacy source title. Reference:
 * https://www.isuzu-engine.co.th/en/engine/model-6hk1/ (7,790 cc).
 * Keep the existing URL and all commercial fields. No specific output or fitment inferred.
 */
export function correctIsuzu6HK1Title(product) {
  if (String(product.id) !== '8460900696226' ||
      product.handle !== '6hk1-turbocharged-7-2l-inline-6-cylinder-diesel-engine-for-isuzu' ||
      product.sku !== 'ACA-240813-01') return product;
  const title = 'Двигатель Isuzu 6HK1';
  const fitment = 'Isuzu 6HK1; точное исполнение сверяем по маркировке и серийному номеру двигателя.';
  if (product.title === title && product.fitment === fitment && product.catalogModifiedOn === '2027-01-01') return product;
  return { ...product, title, fitment, catalogModifiedOn: '2027-01-01' };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import products from '../shared/catalog-turbocharger-products.json' with { type: 'json' };
import rows from '../docs/turbocharger-import/rows.json' with { type: 'json' };
import copy from '../shared/catalog-turbocharger-copy.json' with { type: 'json' };
import { catalogProductSeo } from '../shared/catalog-product-seo.mjs';

test('152 turbocharger metadata records preserve exact PN, source engines and inquiry status', () => {
  assert.equal(Object.keys(copy).length, 152);
  const descriptions = new Set();
  for (const p of products) {
    const seo = catalogProductSeo(p);
    assert(seo.title.includes(p.sku));
    assert(seo.metaDescription.includes(p.sku));
    const engine = rows.find(r => r.handle === p.handle).engine.replaceAll('\n', ', ');
    assert(seo.metaDescription.includes(engine), p.sku);
    assert.match(seo.metaDescription, /Цена по запросу/);
    assert.match(seo.metaDescription, /Применяемость и наличие уточняем/);
    assert.doesNotMatch(seo.metaDescription, /OEM|оригинал|в наличии/);
    assert(seo.metaDescription.length <= 165);
    descriptions.add(seo.metaDescription);
    const html = fs.readFileSync(`dist/public/catalog/${p.handle}/index.html`, 'utf8');
    assert(html.includes(seo.metaDescription));
    assert.doesNotMatch(html, /"offers"\s*:|"price"\s*:/);
  }
  assert.equal(descriptions.size, 152);
});

test('existing engine category exposes turbocharger guide and all 152 crawlable product links', () => {
  const html = fs.readFileSync('dist/public/catalog/category/engine-fuel/index.html', 'utf8');
  assert(html.includes('Турбокомпрессоры: поиск по номеру и проверка исполнения'));
  assert(html.includes('320/06016'));
  for (const p of products) assert(html.includes(`href="/catalog/${p.handle}/"`));
});

test('TB-321020-01 is quote-only without unsupported identity, compatibility or photos', () => {
  const handle = 'cat-c13-turbo-turbocharger-247-2963';
  const sku = 'TB-321020-01';
  for (const file of ['products-006.json', 'search-index-006.json', 'search-index.json',
    'category-indexes/engine-fuel.json', 'category-indexes/turbochargers.json']) {
    const rows = JSON.parse(fs.readFileSync(`dist/public/catalog-data/${file}`, 'utf8'));
    const product = rows.find(row => row.handle === handle);
    assert.equal(product?.sku, sku, file);
    assert.equal(product.fitment, null, file);
    assert.equal(product.minPriceKzt, null, file);
    assert.equal(product.maxPriceKzt, null, file);
    assert.equal(product.available, false, file);
    assert.equal(product.imageUrl, null, file);
    assert.deepEqual(product.gallery ?? [], [], file);
    assert.doesNotMatch(JSON.stringify({ ...product, handle: null }), /247-?296[35]|972H|980C|980F|579150/i, file);
    for (const variant of product.variants ?? []) assert.equal(variant.priceKzt, null, file);
  }
  const html = fs.readFileSync(`dist/public/catalog/${handle}/index.html`, 'utf8');
  assert(html.includes(`<h1>Турбокомпрессор по шильдику · ${sku}</h1>`));
  assert(html.includes(`rel="canonical" href="https://acahydraulic.kz/catalog/${handle}/"`));
  assert(html.includes('Цена по запросу'));
  assert(html.includes('href="https://wa.me/77714177925?text='));
  assert(html.includes('Фото шильдика') || html.includes('фото шильдика'));
  assert.doesNotMatch(html.replaceAll(handle, ''), /247-?296[35]|972H|980C|980F|579(?:\s|&nbsp;)?150|7101316694178\/0[1-4]-|"offers"\s*:|"price"\s*:/i);
});

test('the same build invalidates old indexes, keeps OMS quote-only, and preserves other offers', () => {
  const manifest = JSON.parse(fs.readFileSync('dist/public/catalog-data/manifest.json', 'utf8'));
  assert.match(manifest.dataVersion, /^catalog-[0-9a-f]{16}-oms315-quote-only$/);
  const index = JSON.parse(fs.readFileSync('dist/public/catalog-data/search-index.json', 'utf8'));
  const oms = index.find(row => row.sku === 'CME-HP01501');
  assert.equal(oms?.minPriceKzt, null);
  const omsHtml = fs.readFileSync(`dist/public/catalog/${oms.handle}/index.html`, 'utf8');
  assert.match(omsHtml, /Цена по запросу/);
  assert.doesNotMatch(omsHtml, /269(?:\s|&nbsp;)?100|"offers"\s*:/);
  const priced = index.find(row => row.handle === 'k3v112dt-hydraulic-pump-for-volvo-excavator-ec210b');
  assert.equal(priced?.minPriceKzt, 1600000);
  const pricedHtml = fs.readFileSync(`dist/public/catalog/${priced.handle}/index.html`, 'utf8');
  assert.match(pricedHtml, /"@type":"Offer"/);
  assert.match(pricedHtml, /"price":1600000/);
});

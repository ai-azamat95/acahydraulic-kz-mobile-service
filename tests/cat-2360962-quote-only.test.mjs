import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const id = '7101005103266';
const handle = '236-0962-10r-7224-diesel-fuel-injectors-for-c-9-engine';
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const rows = dir => fs.readdirSync(dir).filter(file => /^products-\d+\.json$/.test(file)).sort().flatMap(file => read(path.join(dir, file)));
let dir, original, prepared, beforeVersion;
function prepare() {
  execFileSync(process.execPath, ['scripts/prepare-public-catalog.mjs'], { cwd: root, env: { ...process.env, CATALOG_DIR: dir }, stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000 });
}
function targets(value) {
  if (!value || typeof value !== 'object') return [];
  const found = String(value.id) === id && 'minPriceKzt' in value ? [value] : [];
  return found.concat(Object.values(value).flatMap(targets));
}
function withoutPrices(product) {
  const { minPriceKzt, maxPriceKzt, variants, ...other } = product;
  return { ...other, ...(variants ? { variants: variants.map(({ priceKzt, ...variant }) => variant) } : {}) };
}
before(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aca-cat2360962-quote-'));
  fs.cpSync(path.join(root, 'client/public/catalog-data'), dir, { recursive: true });
  // Seed public numeric offers even when the checked-in/build snapshot is already quote-only.
  for (const file of fs.readdirSync(dir).filter(file => /^(products-\d+|search-index(?:-\d+)?)\.json$/.test(file))) {
    const filePath = path.join(dir, file); const items = read(filePath); const product = items.find(item => String(item.id) === id);
    if (!product) continue;
    product.minPriceKzt = 262350; product.maxPriceKzt = 1347750;
    product.variants?.forEach((variant, index) => { variant.priceKzt = index ? 1347750 : 262350; });
    fs.writeFileSync(filePath, JSON.stringify(items));
  }
  original = rows(dir);
  // The seeded numeric snapshot needs its own matching version, even when this
  // test is rerun after production preparation has already masked the prices.
  const manifestPath = path.join(dir, 'manifest.json');
  beforeVersion = `catalog-${createHash('sha256').update(JSON.stringify(original)).digest('hex').slice(0, 16)}-oms315-quote-only`;
  fs.writeFileSync(manifestPath, JSON.stringify({ ...read(manifestPath), dataVersion: beforeVersion }));
  prepare(); prepared = rows(dir);
});
after(() => { if (dir) fs.rmSync(dir, { recursive: true, force: true }); });

test('CAT 236-0962 public preparation masks both numeric variants without changing any other product', () => {
  const beforeItem = original.find(item => String(item.id) === id);
  const item = prepared.find(item => String(item.id) === id);
  assert.equal(item.handle, handle); assert.equal(item.sku, 'PYQ-00005-03');
  assert.equal(item.minPriceKzt, null); assert.equal(item.maxPriceKzt, null);
  assert.equal(item.variants.length, 2); assert(item.variants.every(variant => variant.priceKzt === null));
  assert.deepEqual(withoutPrices(item), withoutPrices(beforeItem));
  assert.equal(prepared.length, original.length);
  const previous = new Map(original.map(item => [String(item.id), item]));
  for (const other of prepared) if (String(other.id) !== id) assert.deepEqual(other, previous.get(String(other.id)), `Unrelated product changed: ${other.id}`);
  assert.equal(prepared.filter(item => item.handle === handle).length, 1);
});

test('quote-only prices reach every public JSON representation and invalidate the old cached index', () => {
  for (const file of ['products-006.json', 'search-index-006.json', 'search-index.json', 'category-indexes/fuel-injectors.json', 'category-indexes/engine-fuel.json']) {
    const matches = targets(read(path.join(dir, file)));
    assert.equal(matches.length, 1, file);
    for (const item of matches) {
      assert.equal(item.minPriceKzt, null, file); assert.equal(item.maxPriceKzt, null, file);
      assert(item.variants?.every(variant => variant.priceKzt === null) ?? true, file);
    }
  }
  const manifest = read(path.join(dir, 'manifest.json'));
  const publicHash = createHash('sha256').update(JSON.stringify(rows(dir))).digest('hex').slice(0, 16);
  assert.equal(manifest.dataVersion, `catalog-${publicHash}-oms315-quote-only`);
  assert.notEqual(manifest.dataVersion, beforeVersion, 'Previously cached numeric offers must be invalidated');
  const oms = prepared.find(item => String(item.id) === '8852473184418');
  assert.equal(oms.minPriceKzt, null); assert.equal(oms.maxPriceKzt, null);
  const beforeReplay = JSON.stringify(rows(dir)); const version = manifest.dataVersion;
  prepare(); assert.equal(JSON.stringify(rows(dir)), beforeReplay); assert.equal(read(path.join(dir, 'manifest.json')).dataVersion, version);
});

test('built CAT card has no priced Product offer and the four Merchant entries remain unchanged', () => {
  const html = fs.readFileSync(path.join(root, 'dist/public/catalog', handle, 'index.html'), 'utf8');
  assert.match(html, /Цена(?: и наличие)? по запросу/);
  const schemas = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/giu)].map(match => JSON.parse(match[1]));
  const pricedTypes = value => !value || typeof value !== 'object' ? [] : [value['@type'], ...Object.values(value).flatMap(pricedTypes)].filter(Boolean);
  assert(!pricedTypes(schemas).some(type => ['Product', 'Offer', 'AggregateOffer'].includes(type)));
  for (const value of [...html.matchAll(/<(?:title|meta)\b[^>]*>(?:[^<]*<\/title>)?/giu)].map(match => match[0])) {
    assert.doesNotMatch(value, /262[\s\u00a0\u202f]*350|1[\s\u00a0\u202f]*347[\s\u00a0\u202f]*750/);
  }
  assert(html.includes(`href="https://acahydraulic.kz/catalog/${handle}/"`));
  const feed = fs.readFileSync(path.join(root, 'dist/public/feeds/google-merchant-pumps.xml'));
  assert.equal(createHash('sha256').update(feed).digest('hex'), 'c206e9e6e3d40725c005df277add9be6553977c29ce91e4f96ea071e1d3b7f9c');
  assert.equal(feed.toString().match(/<item>/g)?.length, 4);
  assert(!feed.toString().includes(handle)); assert(!feed.toString().includes(`<g:id>${id}</g:id>`));
});

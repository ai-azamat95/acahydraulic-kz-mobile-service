import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import owners from '../shared/catalog-owner-products.json' with { type: 'json' };
import copy from '../shared/catalog-product-copy.json' with { type: 'json' };

const root = path.resolve(import.meta.dirname, '..');
const specs = [
  ['ACA-ENGINE-CAT-C64-INQUIRY', 'cat-c6-4-engine-320d-inquiry', 3, null],
  ['ACA-CAT-188-4628', 'cat-188-4628-turbocharger', 1, '188-4628'],
  ['ACA-CAT-557-9567', 'cat-557-9567-engine-water-pump', 3, '557-9567'],
  ['ACA-VALVE-CAT-345-349-INQUIRY', 'cat-345-349d-main-control-valve-inquiry', 3, null],
  ['ACA-SWING-CAT-320D-INQUIRY', 'cat-320d-swing-motor-inquiry', 3, null],
  ['ACA-VALVE-SANY-365-375-INQUIRY', 'sany-365-375-control-valve-inquiry', 3, null],
];
const updated = ['8479998541986', 'c15-diesel-engine-assembly', 4];
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));

for (const [id, handle, length, mpn] of specs) {
  test(`evening source ${id}: identity, inquiry-only terms and original photo assets`, () => {
    const matches = owners.filter(p => p.id === id || p.handle === handle);
    assert.equal(matches.length, 1);
    const p = matches[0];
    assert.equal(p.id, id); assert.equal(p.handle, handle);
    assert.equal(p.mpn ?? null, mpn, 'Model inquiries must not invent an OEM part number');
    assert.equal(p.available, false); assert.equal(p.minPriceKzt, null); assert.equal(p.maxPriceKzt, null);
    assert(p.variants.length > 0);
    for (const v of p.variants) { assert.equal(v.priceKzt, null); assert.equal(v.available, false); }
    for (const k of ['ownerEvidence', 'ownerSale', 'ownerProduct', 'approvedSale', 'ownerInventory']) assert.equal(p[k], undefined);
    assert.equal(p.catalogImagePresentation, 'full-width');
    assert.equal(p.gallery.length, length); assert.equal(p.imageUrl, p.gallery[0]);
    for (const file of p.gallery) {
      assert(file.startsWith('/catalog-assets/'));
      const b = fs.readFileSync(path.join(root, 'client/public', file));
      assert.equal(b.toString('ascii', 0, 4), 'RIFF'); assert.equal(b.toString('ascii', 8, 12), 'WEBP');
      assert(b.length < 250_000); assert(!b.includes(Buffer.from('EXIF')));
    }
    assert(p.catalogDescription.includes('Цена по запросу'));
    assert(p.catalogSelection.includes('серийн'));
    assert.equal(copy[handle].name, p.catalogTitle);
    assert.equal(copy[handle].description, p.catalogDescription);
    assert.equal(p.catalogVideos, undefined);
  });
}

test('evening source: C15 keeps the existing offer identity and commercial fields', () => {
  const p = owners.find(p => p.id === updated[0]); assert(p);
  assert.equal(p.handle, updated[1]); assert.equal(p.sku, 'ACA-2400903-02');
  assert.equal(p.available, true); assert.equal(p.minPriceKzt, null); assert.equal(p.maxPriceKzt, null);
  assert.deepEqual(p.variants, [{ id: '44885159936162', title: '', sku: 'ACA-2400903-02', available: true, priceKzt: null, options: [] }]);
  assert.equal(p.gallery.length, 4);
  assert(p.catalogImageCaption.includes('TXY08032'));
  assert(p.catalogDescription.includes('543-4407'));
  assert(p.catalogDescription.includes('пример'));
  assert(!JSON.stringify(p).includes('cat-c15-outdoor'));
  assert(!p.mpn, 'Example arrangement must not become the generic C15 offer MPN');
});

test('evening source: held materials and unconfirmed cross-codes do not become catalog aliases', () => {
  for (const id of ['8138137829538', '8460900696226', '8677938069666']) assert(!owners.some(p => p.id === id));
  const scope = owners.filter(p => specs.some(([id]) => p.id === id));
  const text = JSON.stringify(scope);
  for (const code of ['213405648', '28170119', 'T435425', '9250922', '9250921', '4637117', 'M7603', '482-2083', '10R-8240', '20R-8892']) assert(!text.includes(code), code);
  assert(!scope.some(p => /^(C7\.1|CAT C7\.1)$/i.test(p.model ?? '')));
  const c64 = scope.find(p => p.id === specs[0][0]);
  assert(c64.catalogQualityNote.includes('Восстановлен по заявлению поставщика'));
  assert(c64.catalogQualityNote.includes('заводской Cat Reman'));
  assert(scope.find(p => p.mpn === '557-9567').catalogDescription.includes('системы охлаждения'));
});

test('evening generated products: one canonical/indexed identity and truthful quote-only schema', () => {
  const map = read('dist/public/catalog-data/product-map.json');
  const index = read('dist/public/catalog-data/search-index.json');
  const sitemap = fs.readFileSync(path.join(root, 'dist/public/sitemap-products.xml'), 'utf8');
  for (const [id, handle] of [...specs, updated]) {
    assert.equal(index.filter(p => p.id === id).length, 1);
    assert.equal(index.filter(p => p.handle === handle).length, 1);
    const chunk = read(`dist/public/catalog-data/products-${String(map[handle]).padStart(3, '0')}.json`);
    const p = chunk.find(p => p.id === id); assert(p);
    const html = fs.readFileSync(path.join(root, 'dist/public/catalog', handle, 'index.html'), 'utf8');
    assert(html.includes(`rel="canonical" href="https://acahydraulic.kz/catalog/${handle}/"`));
    assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    assert(html.includes(p.imageUrl)); assert(html.includes('Цена по запросу'));
    assert(sitemap.includes(`https://acahydraulic.kz/catalog/${handle}/`));
    assert(!html.includes('data-static-product-schema'), 'No price-bearing product schema for quote-only offers');
    assert(!html.includes('VideoObject'));
  }
});

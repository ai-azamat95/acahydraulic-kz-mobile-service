import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import owners from '../shared/catalog-owner-products.json' with { type: 'json' };
import ledger from '../docs/catalog-owner-photo-batch-20261229/manifest.json' with { type: 'json' };
import { catalogProductSeo, catalogProductIsHydraulicPump } from '../shared/catalog-product-seo.mjs';

const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const batch = ledger.products.map(row => owners.find(p => String(p.id) === row.id));
const byId = id => batch.find(p => String(p.id) === id);

test('December owner photos update six identities and add eight distinct quote-only items', () => {
  assert.equal(batch.length, 14);
  assert(batch.every(Boolean));
  assert.equal(new Set(batch.map(p => p.id)).size, 14);
  assert.equal(ledger.products.filter(p => p.action === 'update').length, 6);
  assert.equal(ledger.products.filter(p => p.action === 'add').length, 8);
  for (const row of ledger.products) {
    const p = byId(row.id);
    assert.equal(p.handle, row.handle);
    assert.equal(p.sku, row.sku);
    assert.equal(p.imageUrl, p.gallery[0]);
    assert.equal(p.catalogImagePresentation, 'full-width');
    assert.notEqual(p.fitment, p.catalogSelection, 'Keep the short technical summary distinct from the inquiry instructions');
    assert.equal(p.gallery.length, row.galleryCount);
    assert.equal(owners.filter(other => String(other.id) === row.id || other.handle === row.handle).length, 1);
    if (row.action === 'add') {
      assert.equal(p.available, false);
      assert.equal(p.minPriceKzt, null);
      assert.equal(p.maxPriceKzt, null);
      assert(p.variants.every(v => !v.available && v.priceKzt === null));
      assert.match(p.catalogPriceNote, /Под заказ/);
      assert(!p.ownerInventory && !p.ownerSale && !p.ownerProduct && !p.approvedSale);
    }
    const seo = catalogProductSeo(p);
    assert.match(seo.name, /[А-Яа-яЁё]/u);
    assert.match(seo.metaDescription, /Казахстан/u);
  }
});

test('existing IDs, exact URLs, SKUs and commercial fields survive the photo update', () => {
  const expected = [
    ['9010359304354','fuel-injector-4964172-for-cummins-qsk-qsk38-qsk50-engine','PYQ-00435-01',true,430800],
    ['8474958921890','4hk1-engine-assembly-for-isuzu-4hk1-engine-assembly4hk1-engine-assembly-for-isuzu','ACA-240830-01',true,null],
    ['ACA-CAT-253-0618-ORIGINAL','cat-253-0618-original-fuel-injector','253-0618',false,null],
    ['7621846925474','oil-pressure-sensor-194-6725-for-caterpillar-cat-c15-mxs-bxs-nxs-c-15','E-105056-01',true,39900],
    ['7622855065762','194-6722-1946722-pressure-sensor-for-caterpillar-excavator-322c-325c-345b','E-105006-01',true,46650],
    ['8852473184418','hydraulic-motor-oms315-151f0506-oms315151f0506-for-danfoss','CME-HP01501',true,null],
  ];
  for (const [id, handle, sku, available, price] of expected) {
    const p = byId(id);
    assert.equal(p.handle, handle);
    assert.equal(p.sku, sku);
    assert.equal(p.available, available);
    assert.equal(p.minPriceKzt, price);
    assert.equal(p.maxPriceKzt, price);
    assert(p.variants.every(v => v.available === available && v.priceKzt === price));
  }
});

test('different nameplate numbers, incomplete evidence and manufacturer claims stay separate', () => {
  const a = byId('ACA-CASAPPA-79930029'), b = byId('ACA-CASAPPA-7993003H');
  assert.notEqual(a.id, b.id);
  assert.notEqual(a.handle, b.handle);
  assert.notEqual(a.imageUrl, b.imageUrl);
  assert(!JSON.stringify(a).includes('7993003H'));
  assert(!JSON.stringify(b).includes('79930029'));
  assert(!JSON.stringify([a,b]).includes('79930039'));
  const pump = byId('ACA-CAT-187-7419');
  assert(!JSON.stringify(pump).includes('187-7420'));
  assert(!JSON.stringify(byId('ACA-CUMMINS-2881089')).match(/F00BJ00008|F00BL0J014|4964172/));
  const sg = byId('ACA-SG04E-304');
  assert.equal(sg.brand, undefined);
  assert.equal(sg.gallery.length, 1);
  assert.match(sg.catalogDescription, /шильдик/);
  assert(!JSON.stringify(sg).includes('KYB'));
  assert(!JSON.stringify(byId('8474958921890')).includes('E5CC'));
  assert.equal(byId('8852473184418').brand, 'White');
  assert.match(byId('8852473184418').catalogDescription, /отливка Danfoss/);
  assert.equal(catalogProductIsHydraulicPump(byId('ACA-DANFOSS-11166743')), false);
  assert.equal(catalogProductIsHydraulicPump(byId('ACA-CAT-398-0940')), false);
  assert(!byId('ACA-CAT-398-0940').catalogTitle.includes('датчик'));
});

test('23 full-frame WebP photographs match the reviewed publication manifest', () => {
  assert.equal(ledger.assets.length, 23);
  assert.equal(ledger.excluded.length, 3);
  for (const asset of ledger.assets) {
    const bytes = fs.readFileSync('client/public' + asset.publicPath);
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    assert.equal(bytes.length, asset.bytes);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256);
    assert(bytes.length < 400_000, asset.publicPath);
    assert(asset.width <= 1400 && asset.height <= 1400);
    assert(Math.abs(asset.width / asset.height - asset.sourceWidth / asset.sourceHeight) < 0.003);
    assert(byId(asset.productId).gallery.includes(asset.publicPath));
  }
  assert(!ledger.assets.some(a => /4051|3109_Original|179_1793959706/.test(a.source)));
});

test('prepared search, static routes and sitemaps contain each intended identity once', () => {
  const index = read('client/public/catalog-data/search-index.json');
  const map = read('client/public/catalog-data/product-map.json');
  const sitemap = fs.readFileSync('dist/public/sitemap-products.xml', 'utf8');
  for (const p of batch) {
    assert.equal(index.filter(row => String(row.id) === String(p.id)).length, 1);
    const full = read(`client/public/catalog-data/products-${String(map[p.handle]).padStart(3, '0')}.json`).find(row => row.handle === p.handle);
    assert.deepEqual(full.gallery, p.gallery);
    const html = fs.readFileSync(`dist/public/catalog/${p.handle}/index.html`, 'utf8');
    assert(html.includes(`rel="canonical" href="https://acahydraulic.kz/catalog/${p.handle}/"`));
    assert(html.includes(p.imageUrl));
    assert(html.includes(catalogProductSeo(p).name));
    assert(sitemap.includes(`https://acahydraulic.kz/catalog/${p.handle}/`));
    if (p.minPriceKzt === null) assert(!html.includes('data-static-product-schema'), p.handle);
  }
  assert.equal(index.filter(p => p.handle === '253-0618-10r-2772-fuel-injector-for-caterpillar-c15-c18-c32-diesel-engine').length, 1);
});

test('CAT 187-7419 reuses the native click-to-play media contract without third-party embeds', () => {
  const p = byId('ACA-CAT-187-7419');
  assert.equal(p.catalogVideos.length, 1);
  const video = p.catalogVideos[0];
  assert.equal(video.width, 480);
  assert.equal(video.height, 848);
  assert(fs.statSync('client/public' + video.src).size > 10_000);
  assert(fs.existsSync('client/public' + video.poster));
  const html = fs.readFileSync(`dist/public/catalog/${p.handle}/index.html`, 'utf8');
  const tag = html.match(/<video\b[^>]*>/)?.[0];
  assert(tag);
  assert.match(tag, /controls/);
  assert.match(tag, /playsinline/);
  assert.match(tag, /preload="none"/);
  assert(!/autoplay|\bloop\b/.test(tag));
  assert(html.includes(video.src));
  assert(!html.includes('VideoObject'), 'Do not invent an upload date for a new video schema');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import ownerProducts from '../shared/catalog-owner-products.json' with { type: 'json' };
import videoOverrides from '../shared/catalog-product-videos.json' with { type: 'json' };
import { attachCatalogProductVideos } from '../shared/catalog-product-videos.mjs';
import { rewritePriorityProductImages } from '../scripts/catalog-first-party-images.mjs';

const root = new URL('../', import.meta.url);
const read = file => JSON.parse(fs.readFileSync(new URL(file, root), 'utf8'));
const sensors = [
  ['430-9449', 'cat-430-9449-coolant-level-sensor', 'Датчик уровня охлаждающей жидкости'],
  ['382-2001', 'cat-382-2001-water-in-fuel-sensor', 'Датчик воды в топливе'],
];
const injectorId = '8070379667618';
const injectorHandle = '20r-8968-557-7633-fuel-injector-for-caterpillar-c9-engine-e330d-e340d-excavator';
const injector = () => read('client/public/catalog-data/products-010.json').find(p => String(p.id) === injectorId);
const override = () => videoOverrides.find(p => p.id === injectorId);
const schemas = html => [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/giu)].map(m => JSON.parse(m[1]));
const schemaTypes = value => !value || typeof value !== 'object' ? [] : [value['@type'], ...Object.values(value).flatMap(schemaTypes)].filter(Boolean);

test('the two reviewed CAT sensors are distinct quote-only records with exact search aliases', () => {
  for (const [pn, handle, type] of sensors) {
    const matches = ownerProducts.filter(p => p.id === `ACA-CAT-${pn}`);
    assert.equal(matches.length, 1, pn);
    const p = matches[0];
    assert.equal(p.handle, handle); assert.equal(p.sku, pn); assert.equal(p.mpn, pn);
    assert.equal(p.catalogTitle, `${type} CAT ${pn}`);
    assert.deepEqual(p.categories, ['electrical']); assert.equal(p.category, 'electrical');
    assert.equal(p.minPriceKzt, null); assert.equal(p.maxPriceKzt, null); assert.equal(p.available, false);
    assert.equal(p.variants.length, 1); assert.equal(p.variants[0].priceKzt, null); assert.equal(p.variants[0].available, false);
    assert(p.tags.includes(pn) && p.tags.includes(pn.replace('-', '')));
    assert.match(p.catalogSelection, /серийный номер/);
    for (const flag of ['approvedSale', 'ownerProduct', 'ownerSale', 'ownerInventory', 'ownerEvidence']) assert(!p[flag]);
    assert.doesNotMatch([p.title, p.catalogTitle, p.catalogDescription, p.fitment, p.catalogPriceNote].join(' '), /оригинал|Germany|Германи|\b24\s*\/\s*7\b|7[,.]5.?36|1\/4-18/iu);
    assert.equal(p.gallery.length, 1); assert.equal(p.gallery[0], p.imageUrl);
    assert.equal(p.catalogImagePresentation, 'full-width');
  }
});

test('557-7633 video attaches only to the existing identity and preserves its unresolved title and prices', () => {
  assert.equal(override().handle, injectorHandle); assert.equal(override().sku, 'PYQ-00423-01');
  assert.deepEqual(videoOverrides.map(p => p.id).sort(), ['7101005103266', injectorId].sort());
  const { catalogVideos, ...original } = injector();
  assert.match(original.title, /20R-8064/); assert.match(original.handle, /20r-8968/);
  const result = attachCatalogProductVideos(original);
  assert.deepEqual(result, { ...original, catalogVideos: override().catalogVideos });
  assert.equal(attachCatalogProductVideos(result), result);
  assert.throws(() => attachCatalogProductVideos({ ...original, handle: 'a-different-card' }), /identity/);
  assert.throws(() => attachCatalogProductVideos({ ...original, sku: 'a-different-sku' }), /identity/);
  const other = { ...original, id: 'another-5577633-card' };
  assert.equal(attachCatalogProductVideos(other), other);
  const video = result.catalogVideos[0];
  assert.equal(video.caption, 'Видео изделия (пример исполнения, предоставленный поставщиком)');
  assert.deepEqual(Object.keys(video).sort(), ['caption', 'height', 'poster', 'src', 'width']);
});

function boxes(bytes, start = 0, end = bytes.length) {
  const result = [];
  for (let offset = start; offset < end;) {
    assert(offset + 8 <= end, 'MP4 box header');
    const size = bytes.readUInt32BE(offset);
    assert(size >= 8 && offset + size <= end, 'MP4 box bounds');
    result.push({ type: bytes.toString('ascii', offset + 4, offset + 8), start: offset, end: offset + size });
    offset += size;
  }
  return result;
}

test('optimized assets retain their reviewed hashes; MP4 is H264, silent, eight seconds and faststart', () => {
  const evidence = read('data/catalog-materials-20261230/review.json');
  for (const asset of evidence.assets) {
    const bytes = fs.readFileSync(new URL(`client/public${asset.path}`, root));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256, asset.path);
    if (asset.path.endsWith('.webp')) {
      assert.equal(bytes.toString('ascii', 0, 4), 'RIFF'); assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    }
  }
  const video = override().catalogVideos[0];
  assert.equal(video.width, 480); assert.equal(video.height, 720);
  const bytes = fs.readFileSync(new URL(`client/public${video.src}`, root));
  const top = boxes(bytes); const moov = top.find(b => b.type === 'moov');
  assert(moov.start < top.find(b => b.type === 'mdat').start);
  assert(bytes.includes(Buffer.from('avc1')));
  const movie = boxes(bytes, moov.start + 8, moov.end);
  const handlers = movie.filter(b => b.type === 'trak').map(track => {
    const media = boxes(bytes, track.start + 8, track.end).find(b => b.type === 'mdia');
    const handler = boxes(bytes, media.start + 8, media.end).find(b => b.type === 'hdlr');
    return bytes.toString('ascii', handler.start + 16, handler.start + 20);
  });
  assert.deepEqual(handlers, ['vide'], 'No audio track is published');
  const mvhd = movie.find(b => b.type === 'mvhd');
  assert.equal(bytes.readUInt8(mvhd.start + 8), 0);
  assert.equal(bytes.readUInt32BE(mvhd.start + 24) / bytes.readUInt32BE(mvhd.start + 20), 8);
});

test('all three product entry points are canonical, discoverable and use the correct schema contract', () => {
  const index = read('dist/public/catalog-data/search-index.json');
  const map = read('dist/public/catalog-data/product-map.json');
  const sitemap = fs.readFileSync(new URL('dist/public/sitemap-products.xml', root), 'utf8');
  const electrical = read('dist/public/catalog-data/category-indexes/electrical.json');
  for (const [pn, handle] of sensors) {
    const matches = index.filter(p => p.id === `ACA-CAT-${pn}` || p.handle === handle);
    assert.equal(matches.length, 1, pn); assert.equal(map[handle], 1);
    assert.equal(matches[0].minPriceKzt, null); assert.equal(matches[0].available, false);
    assert.equal(electrical.filter(p => p.id === `ACA-CAT-${pn}`).length, 1);
    const html = fs.readFileSync(new URL(`dist/public/catalog/${handle}/index.html`, root), 'utf8');
    const canonical = `https://acahydraulic.kz/catalog/${handle}/`;
    assert(html.includes(`href="${canonical}"`)); assert(sitemap.includes(`<loc>${canonical}</loc>`));
    assert.match(html, /Цена по запросу/); assert.match(html, /Наличие уточняется|Под заказ/);
    assert(html.includes(matches[0].imageUrl));
    assert(!schemaTypes(schemas(html)).some(t => ['Product', 'Offer', 'AggregateOffer'].includes(t)));
  }
  const matches = index.filter(p => String(p.id) === injectorId);
  assert.equal(matches.length, 1); assert.equal(matches[0].handle, injectorHandle); assert.equal(map[injectorHandle], 10);
  const full = read('dist/public/catalog-data/products-010.json').find(p => String(p.id) === injectorId);
  const { catalogVideos, ...before } = injector();
  const expected = rewritePriorityProductImages({ ...before, catalogVideos: override().catalogVideos }, read('client/public/catalog-data/catalog-image-manifest.json'));
  assert.deepEqual(full, expected, 'Existing first-party image optimization is preserved');
  assert(full.categories.includes('fuel-injectors'));
  const html = fs.readFileSync(new URL(`dist/public/catalog/${injectorHandle}/index.html`, root), 'utf8');
  const video = override().catalogVideos[0];
  const node = [...html.matchAll(/<video\b([^>]*)>([\s\S]*?)<\/video>/giu)].filter(m => m[2].includes(video.src));
  assert.equal(node.length, 1); assert.match(node[0][1], /\bcontrols\b/i); assert.match(node[0][1], /\bplaysinline\b/i);
  assert.match(node[0][1], /preload="none"/); assert.doesNotMatch(node[0][1], /\bautoplay\b/i);
  assert(html.includes(`poster="${video.poster}"`)); assert(html.includes(video.caption));
  assert(html.includes(`href="https://acahydraulic.kz/catalog/${injectorHandle}/"`));
  assert(schemaTypes(schemas(html)).includes('Product')); assert(!schemaTypes(schemas(html)).includes('VideoObject'));
});

test('the four Merchant offers and the prior CAT quote-only card stay unchanged', () => {
  const feed = fs.readFileSync(new URL('dist/public/feeds/google-merchant-pumps.xml', root));
  assert.equal(createHash('sha256').update(feed).digest('hex'), 'c206e9e6e3d40725c005df277add9be6553977c29ce91e4f96ea071e1d3b7f9c');
  assert.equal(feed.toString().match(/<item>/g)?.length, 4);
  for (const [, handle] of sensors) assert(!feed.toString().includes(handle));
  assert(!feed.toString().includes(injectorHandle));
  const cat236 = read('dist/public/catalog-data/products-006.json').find(p => String(p.id) === '7101005103266');
  assert.equal(cat236.minPriceKzt, null); assert.equal(cat236.maxPriceKzt, null);
  assert(cat236.variants.every(v => v.priceKzt === null));
  assert.deepEqual(cat236.catalogVideos, videoOverrides.find(p => p.id === '7101005103266').catalogVideos);
});

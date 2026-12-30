import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import videoOverrides from '../shared/catalog-product-videos.json' with { type: 'json' };
import { attachCatalogProductVideos } from '../shared/catalog-product-videos.mjs';

const root = new URL('../', import.meta.url);
const readJson = file => JSON.parse(fs.readFileSync(new URL(file, root), 'utf8'));
const id = '7101005103266';
const handle = '236-0962-10r-7224-diesel-fuel-injectors-for-c-9-engine';
const canonical = `https://acahydraulic.kz/catalog/${handle}/`;
const override = videoOverrides.find(item => item.id === id);
const products = readJson('client/public/catalog-data/products-006.json');
const product = products.find(item => String(item.id) === id);
const video = () => override.catalogVideos[0];

test('236-0962 video is scoped to the existing CAT C9 identity and changes only media', () => {
  assert.equal(videoOverrides.filter(item => item.id === id).length, 1);
  assert.equal(override.handle, handle);
  assert.equal(override.sku, 'PYQ-00005-03');
  const { catalogVideos, ...original } = product;
  const result = attachCatalogProductVideos(original);
  assert.deepEqual(result, { ...original, catalogVideos: override.catalogVideos });
  assert.equal(attachCatalogProductVideos(result), result, 'Repeated preparation is idempotent');
  assert.throws(() => attachCatalogProductVideos({ ...original, handle: 'another-product' }), /identity/i);
  assert.throws(() => attachCatalogProductVideos({ ...original, sku: '235-2888' }), /identity/i);
  for (const other of [
    { ...original, id: 'ACA-ENGINE-CAT-236-0962-PERKINS', handle: 'engine-part-cat-236-0962-perkins' },
    { ...original, id: 'another-product', handle: '235-2888' },
  ]) assert.equal(attachCatalogProductVideos(other), other);
});

test('the prepared catalog has one existing target in fuel injectors and preserves separate cards', () => {
  const index = readJson('dist/public/catalog-data/search-index.json');
  const preparedProduct = readJson('dist/public/catalog-data/products-006.json').find(item => String(item.id) === id);
  const matches = index.filter(item => String(item.id) === id);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].handle, handle);
  assert(preparedProduct.categories.includes('fuel-injectors'));
  assert(preparedProduct.categories.includes('engine-fuel'));
  assert.deepEqual(preparedProduct.catalogVideos, override.catalogVideos);
  assert.deepEqual(matches[0].catalogVideos, override.catalogVideos);
  assert.equal(readJson('dist/public/catalog-data/product-map.json')[handle], 6);
  assert.equal(index.filter(item => item.catalogVideos?.some(itemVideo => itemVideo.src === video().src)).length, 1);
  const perkins = index.find(item => item.id === 'ACA-ENGINE-CAT-236-0962-PERKINS');
  assert(perkins, 'The separate Perkins record remains in the catalog');
  assert(!perkins.catalogVideos?.some(item => item.src === video().src));
});

test('the supplied silent MP4 and poster are unchanged and do not add unsupported video claims', () => {
  assert.equal(override.catalogVideos.length, 1);
  assert.equal(video().caption, 'Видео изделия 236-0962 (пример исполнения)');
  assert.equal(video().width, 480);
  assert.equal(video().height, 676);
  assert.deepEqual(Object.keys(video()).sort(), ['caption', 'height', 'poster', 'src', 'width']);
  assert.match(video().src, /^\/catalog-media\/cat-236-0962\/inspection\.mp4$/);
  assert.match(video().poster, /^\/catalog-assets\/cat-236-0962\/video-poster\.webp$/);
  const bytes = fs.readFileSync(new URL(`client/public${video().src}`, root));
  assert.equal(bytes.length, 746966);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), '811de06f23e289f223058c1294fdadb41362541c08d009e9df39a2499b9a22b5');
  assert.equal(bytes.toString('ascii', 4, 8), 'ftyp');
  assert(bytes.includes(Buffer.from('avc1')));
  assert(bytes.indexOf(Buffer.from('moov')) < bytes.indexOf(Buffer.from('mdat')), 'MP4 must support faststart');
  const poster = fs.readFileSync(new URL(`client/public${video().poster}`, root));
  assert.equal(createHash('sha256').update(poster).digest('hex'), '5a72f6af6cd91ce27172b85e708481f92846d4f7c21d71ca9c9dd80d52c375ed');
  assert.equal(poster.toString('ascii', 0, 4), 'RIFF');
  assert.equal(poster.toString('ascii', 8, 12), 'WEBP');
});

const htmlPath = new URL(`dist/public/catalog/${handle}/index.html`, root);
test('static product video is user-controlled and its schema follows the public price', { skip: !fs.existsSync(htmlPath) }, () => {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const nodes = [...html.matchAll(/<video\b([^>]*)>([\s\S]*?)<\/video>/giu)];
  const matches = nodes.filter(node => node[2].includes(`src="${video().src}"`));
  assert.equal(matches.length, 1);
  assert.match(matches[0][1], /\bcontrols(?:\s|=|$)/i);
  assert.match(matches[0][1], /\bplaysinline(?:\s|=|$)/i);
  assert.match(matches[0][1], /\bpreload="none"/i);
  assert.doesNotMatch(matches[0][1], /\bautoplay(?:\s|=|$)/i);
  assert(matches[0][1].includes(`poster="${video().poster}"`));
  assert(html.includes(video().caption));
  const canonicalNodes = [...html.matchAll(/<link\b[^>]*rel="canonical"[^>]*>/giu)];
  assert.equal(canonicalNodes.length, 1);
  assert(canonicalNodes[0][0].includes(`href="${canonical}"`));
  const schemas = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/giu)].map(match => JSON.parse(match[1]));
  const publicProduct = readJson('dist/public/catalog-data/products-006.json').find(item => String(item.id) === id);
  assert.equal(schemas.filter(item => item['@type'] === 'Product').length, publicProduct.minPriceKzt === null ? 0 : 1, 'Quote-only cards must not retain the numeric Product offer');
  assert(!schemas.some(item => item['@type'] === 'VideoObject'), 'No original upload date is known');
});

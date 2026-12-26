import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { brandCatalogs, brandCatalogPath } from '../shared/brand-catalog.mjs';
import { formatSeoTitle } from '../shared/seo-meta.mjs';

const dana = brandCatalogs.find(brand => brand.slug === 'dana-spicer');
const read = route => fs.readFileSync(`dist/public${route}index.html`, 'utf8');

test('Dana commercial copy keeps one canonical and qualifies availability rather than promising stock', () => {
  assert.equal(brandCatalogPath(dana), '/dana-spicer/');
  assert.equal(dana.name, 'Dana Spicer');
  assert.deepEqual(dana.aliases, ['dana', 'spicer']);
  assert.match(dana.seoTitle, /Купить мосты и КПП Dana Spicer в Казахстане/);
  assert.match(dana.title, /Мосты и запчасти Dana Spicer/);
  for (const phrase of ['мосты в сборе', 'детали мостов', 'КПП', 'гидротрансформаторы', 'Дана Спайсер', 'Спейсер', 'шильдику', 'передаточное число']) {
    assert(dana.intro.includes(phrase), phrase);
  }
  assert.match(dana.intro, /Цену, срок и наличие подтвердим по запросу/);
  assert.doesNotMatch(dana.intro, /все.{0,20}в наличии|наш склад|официальный дилер|гарантирован.{0,15}совместим/i);
  assert.equal(dana.heroAction, 'Подобрать мост или КПП по шильдику');
});

test('Dana static metadata, first-screen CTA and schema use the commercial configuration', () => {
  const html = read('/dana-spicer/');
  assert(html.includes(formatSeoTitle(dana.seoTitle)));
  assert(html.includes(dana.description));
  assert(html.includes(`<h1>${dana.title}</h1>`));
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert(html.includes('href="#catalog-search"') && html.includes(dana.heroAction));
  assert(html.includes('rel="canonical" href="https://acahydraulic.kz/dana-spicer/"'));
  const schemas = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
  const collection = schemas.find(schema => schema['@type'] === 'CollectionPage');
  assert.equal(collection.name, dana.title);
  assert.equal(collection.mainEntity.numberOfItems, 293);
  assert(!schemas.some(schema => schema['@type'] === 'Offer'));
  assert(!fs.existsSync('dist/public/catalog/brand/dana-spicer/index.html'));
});

test('Dana is linked from the existing home footer and its lastmod changes only for the reviewed date', () => {
  assert.match(read('/'), /href="\/dana-spicer\/"[^>]*>Мосты и запчасти Dana Spicer<\/a>/);
  // React separates the same visible anchor label/count with empty comments.
  const catalog = read('/catalog/').replace(/<!--\s*-->/g, '');
  assert.match(catalog, /href="\/dana-spicer\/"[^>]*>Dana Spicer · 293<\/a>/);
  const sitemap = fs.readFileSync('dist/public/sitemap-catalog-landings.xml', 'utf8');
  assert(sitemap.includes(`<loc>https://acahydraulic.kz/dana-spicer/</loc><lastmod>${dana.modifiedDate}</lastmod>`));
  assert.equal(dana.modifiedDate, '2026-12-25');
  assert(!sitemap.includes('https://acahydraulic.kz/catalog/brand/dana-spicer/'));
});

test('All four home languages use a descriptive link to the same existing Dana canonical', () => {
  const links = [
    ['/', 'Мосты и запчасти Dana Spicer'],
    ['/kk/', 'Dana Spicer көпірлері мен қосалқы бөлшектері'],
    ['/en/', 'Dana Spicer axles and spare parts'],
    ['/zh/', 'Dana Spicer 车桥与配件'],
  ];
  for (const [route, label] of links) {
    const html = read(route);
    const footer = html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0];
    assert(footer, route);
    assert.equal((footer.match(/href="\/dana-spicer\/"/g) || []).length, 1, route);
    assert(footer.includes(`>${label}</a>`), route);
  }
});

test('Robots advertises the existing four-URL supplier sitemap without removing other sitemap directives', () => {
  for (const path of ['client/public/robots.txt', 'dist/public/robots.txt']) {
    const robots = fs.readFileSync(path, 'utf8');
    assert.equal((robots.match(/^Sitemap: https:\/\/acahydraulic\.kz\/sitemap-suppliers\.xml$/gm) || []).length, 1, path);
    for (const name of ['sitemap.xml', 'sitemap-cases.xml', 'sitemap-products.xml', 'sitemap-catalog-landings.xml', 'sitemap-videos.xml', 'sitemap-stock.xml', 'sitemap-parker.xml']) {
      assert(robots.includes(`Sitemap: https://acahydraulic.kz/${name}`), path + ': ' + name);
    }
  }
  const sitemap = fs.readFileSync('dist/public/sitemap-suppliers.xml', 'utf8');
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  assert.deepEqual(locations.sort(), ['https://acahydraulic.kz/suppliers/', 'https://acahydraulic.kz/kk/suppliers/', 'https://acahydraulic.kz/en/suppliers/', 'https://acahydraulic.kz/zh/suppliers/'].sort());
});

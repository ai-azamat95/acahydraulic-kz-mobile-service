import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { compactSeoDescription, formatSeoTitle } from '../shared/seo-meta.mjs';
import landingData from '../shared/catalog-landings.json' with { type: 'json' };
import guides from '../shared/catalog-brand-selection-guides.json' with { type: 'json' };
import revisions from '../shared/catalog-content-revisions.json' with { type: 'json' };

const names = { rexroth: 'Bosch Rexroth', danfoss: 'Danfoss', kawasaki: 'Kawasaki KPM', perkins: 'Perkins', cummins: 'Cummins' };
const readPage = route => fs.readFileSync(`dist/public${route}index.html`,'utf8');
const sitemap = name => fs.readFileSync(`dist/public/${name}.xml`,'utf8');

test('five existing brand routes have distinct localized copy, matching canonical and no invented terms', () => {
  assert.deepEqual([...revisions.brandSearchSeo.brands].sort(), Object.keys(names).sort());
  const titles = new Set();
  const descriptions = new Set();
  const map = sitemap('sitemap-catalog-landings');
  for (const [slug, name] of Object.entries(names)) {
    const route = `/catalog/brand/${slug}/`;
    const page = readPage(route);
    const landing = landingData.brands.find(brand => brand.slug === slug);
    titles.add(landing.title);
    descriptions.add(landing.description);
    const title = formatSeoTitle(landing.title);
    assert.ok(title.includes(name), slug);
    assert.match(title, /Казахстане/);
    assert.equal(page.match(/<title\b[^>]*>([^<]*)<\/title>/)?.[1], title, slug);
    assert.ok(page.includes(`<h1>${landing.title}</h1>`), slug);
    assert.equal(page.match(/<meta\b[^>]*name="description"[^>]*content="([^"]*)"/)?.[1], compactSeoDescription(landing.description), slug);
    assert.ok(page.includes(landing.intro), slug);
    assert.ok(page.includes(`href="https://acahydraulic.kz${route}"`), slug);
    assert.equal((page.match(/<h1(?:\s|>)/g) || []).length, 1, slug);
    assert.doesNotMatch(landing.title+' '+landing.description+' '+landing.intro, /\b24\/7\b|в наличии|официальный дилер|гарантия \d/i, slug);
    assert.ok(map.includes(`<loc>https://acahydraulic.kz${route}</loc><lastmod>${revisions.brandCatalogTemplate.modifiedDate}</lastmod>`), slug);
    assert.ok(guides[slug] && page.includes(guides[slug].heading), slug);
    for (const link of guides[slug].links) {
      assert.ok(page.includes(`href="${link.href}"`), link.href);
      assert.ok(fs.existsSync(`dist/public${link.href}index.html`), link.href);
    }
  }
  assert.equal(titles.size, 5);
  assert.equal(descriptions.size, 5);
  assert.ok(!map.includes('/catalog/brand/bosch/'), 'Bosch Rexroth has one canonical brand page');
});

test('engine and pump entry points offer real links to the existing brands without JavaScript', () => {
  const enginePath = '/catalog/category/engine-fuel/';
  const servicePath = '/services/hydraulic-pumps/';
  for (const [source, brands] of [[enginePath,['perkins','cummins']], [servicePath,['rexroth','danfoss','kawasaki']]]) {
    const page = readPage(source);
    for (const slug of brands) assert.ok(page.includes(`href="/catalog/brand/${slug}/"`), [source,slug]);
  }
  const date = revisions.brandSearchSeo.modifiedDate;
  assert.ok(sitemap('sitemap-catalog-landings').includes(`<loc>https://acahydraulic.kz${enginePath}</loc><lastmod>${date}</lastmod>`));
  assert.ok(sitemap('sitemap').replace(/<\/loc>\s+<lastmod>/g, '</loc><lastmod>').includes(`<loc>https://acahydraulic.kz${servicePath}</loc><lastmod>${date}</lastmod>`));
  assert.ok(readPage('/catalog/brand/cummins/').includes('href="/parts/engines-complete/cummins/"'));
  const engine = readPage(enginePath);
  assert.ok(engine.includes('Топливная аппаратура Bosch'));
  assert.ok(engine.includes('не гидравлика Bosch Rexroth'));
  for (const handle of [
    'fuel-injector-0445120177-5254261-for-bosch-cummins-engine-6-7l-isb-qsb',
    'fuel-injection-pump-0445010512-0445010559-for-bosch-iveco-cr-cp4s1-r45-20',
  ]) {
    assert.ok(engine.includes(`href="/catalog/${handle}/"`));
    assert.ok(fs.existsSync(`dist/public/catalog/${handle}/index.html`));
  }
});

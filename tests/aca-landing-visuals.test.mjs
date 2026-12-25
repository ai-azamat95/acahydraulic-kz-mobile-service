import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
const read = (file) => readFileSync(file, 'utf8');
const map = JSON.parse(read('shared/aca-landing-visuals.json'));

test('landing background and case clips are local, linked and within their size budget', () => {
  const app = read('client/src/App.tsx');
  for (const item of Object.values(map)) {
    assert.match(item.caseHref, /^\/cases\/[a-z0-9-]+\/$/);
    assert.ok(app.includes(item.caseHref.slice(0, -1)));
    for (const [key, max] of [['photo', 300000], ['poster', 12000], ['video', 175000]]) {
      assert.match(item[key], /^\/(?:images|media)\/[a-z0-9/.\-]+$/);
      const size = statSync('client/public' + item[key]).size;
      assert.ok(size > 0 && size <= max, `${key} is ${size} bytes`);
    }
  }
  assert.match(map.pumps.credit, /отдельный кейс/);
});

test('browser video is deferred and retains an accessible, direct case link', () => {
  const jsx = read('client/src/components/ACALandingVisual.tsx');
  assert.match(jsx, /href=\{localizedHref\(data.caseHref\)\}/);
  assert.match(jsx, /IntersectionObserver/);
  assert.match(jsx, /prefers-reduced-motion/);
  assert.match(jsx, /saveData/);
  assert.match(jsx, /preload="none"/);
  assert.doesNotMatch(jsx, /<video[^>]*\s(?:src=|autoPlay)/);
});

test('only the agreed landing templates opt in; the catalog search and service form are preserved', () => {
  const catalog = read('client/src/pages/Catalog.tsx');
  const repair = read('client/src/pages/services/MobileRepair.tsx');
  assert.match(catalog, /routeBrand\?\.slug === "danfoss" \|\| routeBrand\?\.slug === "rexroth"/);
  assert.match(catalog, /<form id="catalog-search" onSubmit=\{searchCatalog\}/);
  assert.match(catalog, /<CatalogFeaturedVideo language=\{language\}/);
  assert.match(repair, /<B2BLeadForm \/>/);
  assert.match(repair, /onClick=\{\(\) => setIsFormOpen\(true\)\}/);
  assert.match(read('scripts/create-catalog-landing-routes.mjs'), /type === 'brand' && \(slug === 'danfoss' \|\| slug === 'rexroth'\)/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { mainPageStyles } from '../scripts/lib/main-page-styles.mjs';

const manifest = {
  'src/pages/Catalog.tsx': { imports: ['_shared', '_filters'], css: ['assets/catalog.css'], dynamicImports: ['src/pages/Contacts.tsx'] },
  '_shared': { css: ['assets/index.css'] },
  '_filters': { imports: ['_shared'], css: ['assets/filters.css'] },
  'src/pages/Contacts.tsx': { css: ['assets/contacts.css'] },
};
const html = '<script type="module" src="/assets/index.js"></script><link rel="stylesheet" href="/assets/index.css">';

test('static page loads dependency CSS in order, without duplicate shell CSS or unrelated lazy pages', () => {
  assert.deepEqual(mainPageStyles(manifest, '/catalog/', html), ['/assets/filters.css', '/assets/catalog.css']);
  assert.deepEqual(mainPageStyles(manifest, '/contacts/', html), ['/assets/contacts.css']);
  assert.deepEqual(mainPageStyles(manifest, '/', html), []);
  assert.deepEqual(mainPageStyles({}, '/catalog/', html), []);
});
test('page CSS preserves the Vite asset base and remains idempotent', () => {
  const baseHtml = html.replaceAll('/assets/', '/acahydraulic-kz-mobile-service/assets/');
  const expected = ['/acahydraulic-kz-mobile-service/assets/filters.css', '/acahydraulic-kz-mobile-service/assets/catalog.css'];
  assert.deepEqual(mainPageStyles(manifest, '/catalog/', baseHtml), expected);
  const rendered = baseHtml + expected.map(href => `<link rel="stylesheet" href="${href}">`).join('');
  assert.deepEqual(mainPageStyles(manifest, '/catalog/', rendered), []);
});
test('missing eager dependency fails instead of silently producing an unstyled page', () => {
  assert.throws(() => mainPageStyles({ 'src/pages/Catalog.tsx': { imports: ['_missing'] } }, '/catalog/', html), /Missing CSS dependency/);
});

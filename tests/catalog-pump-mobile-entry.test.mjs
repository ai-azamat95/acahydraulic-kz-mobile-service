import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const catalogSource = fs.readFileSync('client/src/pages/Catalog.tsx', 'utf8');
const helperSource = fs.readFileSync('client/src/lib/catalogPumpEntry.ts', 'utf8');
const mobileCss = fs.readFileSync('client/src/catalog-mobile.css', 'utf8');

test('the hydraulic-pump entry actions sit between the landing heading and search modes', () => {
  const headingIndex = catalogSource.indexOf('aca-landing-heading');
  const entryIndex = catalogSource.indexOf('data-pump-entry="hydraulic-pumps"');
  const searchModesIndex = catalogSource.indexOf('aria-label={ui.searchType}', headingIndex);

  assert.match(catalogSource, /categoryLanding\?\.id === "hydraulic-pumps" && \(/);
  assert.ok(headingIndex >= 0, 'landing heading is required');
  assert.ok(entryIndex > headingIndex, 'entry actions must follow the landing heading');
  assert.ok(searchModesIndex > entryIndex, 'search modes must follow the entry actions');
});

test('the part-number action focuses the existing search input without navigation', () => {
  const handler = catalogSource.match(/const focusPumpPartSearch = \(\) => \{[\s\S]*?\n  \};/)?.[0] || '';

  assert.match(catalogSource, /id="catalog-part-query"/);
  assert.match(catalogSource, /ref={partQueryRef}/);
  assert.match(catalogSource, /data-pump-entry-action="part-search"/);
  assert.match(handler, /setSearchMode\("part"\)/);
  assert.match(handler, /\.focus\(/);
  assert.match(handler, /\.scrollIntoView\(/);
  assert.doesNotMatch(handler, /navigate|history|location|URLSearchParams/);
});

test('the nameplate action uses the managed React analytics path and a static safe href', () => {
  const anchor = catalogSource.match(/<a\b[\s\S]*?data-pump-entry-action="nameplate-whatsapp"[\s\S]*?<\/a>/)?.[0] || '';

  assert.match(anchor, /href={pumpCategoryWhatsAppHref\(language\)}/);
  assert.match(anchor, /data-aca-contact-managed="react"/);
  assert.match(anchor, /trackCatalogEvent\("catalog_whatsapp_click"/);
  assert.doesNotMatch(anchor, /gtag_report_conversion|send_to|AW-/);
  assert.doesNotMatch(helperSource, /window\.location|location\.search|campaignAttribution|catalogCampaign|utm_|gclid|gbraid|wbraid/i);
});

test('the entry block is mobile-only and keeps two distinct actions', () => {
  assert.match(mobileCss, /\.aca-pump-entry-actions\{display:none\}/);
  assert.match(mobileCss, /@media\(max-width:767px\)[\s\S]*?\.aca-pump-entry-actions\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(mobileCss, /\.aca-pump-entry-action/);
});

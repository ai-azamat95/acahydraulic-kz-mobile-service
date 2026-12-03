import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  buildCommercialReview,
  individuallyConfirmedPriceIds,
} from '../scripts/audit-catalog-commercial-review.mjs';

const products = JSON.parse(fs.readFileSync(path.resolve('client/public/catalog-data/search-index.json'), 'utf8'));
const review = buildCommercialReview(products);
const manifest = JSON.parse(fs.readFileSync(path.resolve('client/public/catalog-data/manifest.json'), 'utf8'));
const isOmsQuoteOnlyBuild = manifest.dataVersion?.endsWith('-oms315-quote-only');
const omsId = '8852473184418';

test('legacy hydraulic prices stay a review queue and exclude saved confirmations', () => {
  const oms = products.find(product => String(product.id) === omsId);
  assert.equal(oms?.sku, 'CME-HP01501');
  const omsRows = review.prices.filter(row => row.id === omsId);
  if (isOmsQuoteOnlyBuild) {
    assert.equal(oms.minPriceKzt, null, 'prepared OMS must not retain a public price');
    assert.equal(oms.maxPriceKzt, null, 'prepared OMS must not retain a public price');
    assert.equal(omsRows.length, 0, 'quote-only OMS must not remain in the numeric price review');
    assert.equal(review.prices.length, 777);
    // Reinstating the one known raw price must bring back exactly this row.
    const restored = buildCommercialReview(products.map(product => String(product.id) === omsId
      ? { ...product, minPriceKzt: 269100, maxPriceKzt: 269100 }
      : product));
    assert.equal(restored.prices.length, 778);
    assert.deepEqual(restored.prices.filter(row => row.id !== omsId), review.prices);
  } else {
    assert.equal(review.prices.length, 778);
    assert.equal(omsRows.length, 1, 'unprepared snapshot still has one OMS price to review');
  }
  assert(review.prices.every((row) => Number.isFinite(row.currentMinPriceKzt) && row.currentMinPriceKzt > 0));
  assert(review.prices.every((row) => !String(row.id).startsWith('ACA-PUMP-')));
  assert(review.prices.every((row) => !individuallyConfirmedPriceIds.has(row.id)));
});

test('category review reproduces the bounded candidate list without changing catalog data', () => {
  assert.equal(review.categories.length, 41);
  assert.equal(review.categories.filter((row) => row.status === 'Исправлено').length, 41);
  assert.equal(review.categories.filter((row) => row.status === 'Отложено').length, 0);
  assert(review.categories.filter((row) => row.status === 'Исправлено').every((row) => row.currentCategory === row.reviewedCategory));
  assert(review.categories.filter((row) => row.status === 'Отложено').every((row) => row.reviewedCategory === ''));
});

import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import owners from '../shared/catalog-owner-products.json' with { type: 'json' };
import copy from '../shared/catalog-product-copy.json' with { type: 'json' };

const skus = [
  'R910938977', 'A4VG56EZ2DM1/32R-NSC02F023SP-K', 'PV140R1K1T1NMMC',
  'R902481216', 'R902245826', 'R902245023', 'R902418820', 'R902415627',
  '6423-338', '83098135', 'R902404170', '180B3008', '180B3005', '180B3032',
  '180B3010', 'R902245298', 'R902423294', 'A15VSO175E2CHV/11MRVE4B2PU0000-0',
  '83042034', '90R100KP1CD80L4S1F01GBA', 'R902466849', 'A4VSO250E02/30R-PPB13N00',
];
test('new quote-only cohort retains exact identities and 59 original unframed images', () => {
  const batch = owners.filter(p => skus.includes(p.sku));
  assert.equal(batch.length, 22);
  assert.equal(batch.reduce((n,p) => n + (p.gallery?.length || 0), 0), 59);
  assert.equal(owners.filter(p => p.catalogImagePresentation === 'full-width').length, 21);
  for (const p of batch) {
    assert.equal(p.available, false);
    assert.equal(p.minPriceKzt, null);
    assert.equal(p.maxPriceKzt, null);
    assert(!p.catalogImageCaption);
    assert.notEqual(p.fitment, p.catalogSelection);
    assert(!/LiuGong|Zoomlion/i.test(copy[p.handle].name));
    if (p.imageUrl) {
      assert.equal(p.catalogImageLabel, '');
      assert.equal(p.catalogImagePresentation, 'full-width');
      assert.equal(p.gallery[0], p.imageUrl);
      for (const img of p.gallery) assert(fs.existsSync('client/public' + img), img);
    } else {
      assert.equal(p.sku,'A4VSO250E02/30R-PPB13N00');
      assert.equal(p.catalogImagePresentation, undefined);
    }
  }
});

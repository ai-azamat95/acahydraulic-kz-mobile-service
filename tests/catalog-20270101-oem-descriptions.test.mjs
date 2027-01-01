import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogProductSeo } from '../shared/catalog-product-seo.mjs';
import { correctIsuzu6HK1Title } from '../scripts/catalog-category-corrections.mjs';
import ownerProducts from '../shared/catalog-owner-products.json' with { type: 'json' };
const fixture = { id:'8460900696226', handle:'6hk1-turbocharged-7-2l-inline-6-cylinder-diesel-engine-for-isuzu', sku:'ACA-240813-01', title:'6HK1 Turbocharged 7.2L Inline 6-Cylinder Diesel Engine for Isuzu', fitment:'Isuzu', category:'engine-fuel', available:true, minPriceKzt:null, gallery:['/unchanged.webp'] };
test('6HK1 correction is exact-ID scoped, preserves route and commercial data', () => {
  const actual = correctIsuzu6HK1Title(fixture);
  const {title,fitment,catalogModifiedOn,...unchanged}=actual;
  const {title:oldTitle,fitment:oldFitment,...expected}=fixture;
  assert.deepEqual(unchanged,expected);
  assert.equal(title,'Двигатель Isuzu 6HK1');
  assert.match(catalogProductSeo(actual).description,/7790 см³/);
  assert.doesNotMatch(JSON.stringify(catalogProductSeo(actual)),/7\.2L/);
  assert.equal(correctIsuzu6HK1Title(actual),actual);
  const unrelated={...fixture,sku:'other'};
  assert.equal(correctIsuzu6HK1Title(unrelated),unrelated);
});
for (const [mpn, pattern] of [['194-6722',/латунный датчик давления 116 кПа/],['194-6725',/стальной датчик давления 1135 кПа/],['187-7419',/рулевого управления и тормозной системы/],['398-0940',/выключатель кондиционера 24 В/]]) {
  test(`CAT ${mpn} OEM reference is present in both product data and rendered SEO copy`, () => {
    const item=ownerProducts.find(p=>p.mpn===mpn);
    assert.ok(item);
    assert.match(item.catalogDescription,pattern);
    const seo=catalogProductSeo(item);
    assert.match(seo.description,pattern);
    assert.match(seo.metaDescription,new RegExp(mpn));
    assert.match(seo.description,/каталог/i);
  });
}

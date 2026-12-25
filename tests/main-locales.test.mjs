import test from 'node:test';
import assert from 'node:assert/strict';
import {mainLocalePath,mainLocaleHref,mainLocaleAlternates,mainPagePaths,mainSearchHref} from '../shared/main-locales.mjs';

test('main language URLs keep Russian canonicals and explicit locale paths',()=>{
  for(const path of mainPagePaths)for(const locale of ['ru','kk','en','zh']){
    const href=mainLocaleHref(path,locale);
    assert.deepEqual(mainLocalePath(href),{locale,path,suffix:''});
    assert.equal(mainLocaleAlternates(href).length,4);
  }
  assert.equal(mainLocaleHref('/en/about/','ru'),'/about/');
  assert.equal(mainLocaleHref('/catalog?utm_source=google&utm_medium=cpc&q=83073386#catalog-search','zh'),'/zh/catalog/?utm_source=google&utm_medium=cpc&q=83073386#catalog-search');
  assert.equal(mainLocaleHref('/services/mobile-repair/','kk'),'/kk/services/mobile-repair/');
});
test('a new exact search keeps the selected main language and incoming campaign values',()=>{
  const incoming='q=old&page=4&utm_source=google&utm_medium=cpc&utm_campaign=aca_pumps_order_2026_10&gclid=SYNTHETIC_ONLY';
  const target=mainSearchHref('/catalog?q=198131-EXP','zh',incoming);
  const url=new URL(target,'https://acahydraulic.kz');
  assert.equal(url.pathname,'/zh/catalog/');assert.equal(url.searchParams.get('q'),'198131-EXP');
  assert.equal(url.searchParams.get('utm_campaign'),'aca_pumps_order_2026_10');
  assert.equal(url.searchParams.get('gclid'),'SYNTHETIC_ONLY');assert.equal(url.searchParams.has('page'),false);
  assert.equal(mainSearchHref('/dana-spicer/?q=4266328','en',incoming).split('?')[0],'/dana-spicer/');
  assert.equal(mainSearchHref('https://example.invalid/','en',incoming),'https://example.invalid/');
});
test('original SKU, OEM, case, brand, account and commerce paths are never invented or rewritten',()=>{
  for(const path of ['/catalog/example-oem-sku/','/dana-spicer/10418544/','/stock/441509/','/catalog/brand/danfoss/','/cases/xcmg-xz320e-remont-gnb/','/cart/','/checkout/','/account/','/offer/','https://wa.me/77714177925','//example.invalid/']){
    assert.equal(mainLocaleHref(path,'zh'),path);
    assert.deepEqual(mainLocaleAlternates(path),[]);
  }
  assert.throws(()=>mainLocaleHref('/','invalid'),/unsupported_main_locale/);
});

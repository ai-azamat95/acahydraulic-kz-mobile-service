import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { usesTransmissionInquiry, transmissionPartReference, transmissionInquiryMessage } from '../shared/transmission-inquiry.mjs';

for (const [slug, brand, path] of [['dana-spicer','Dana Spicer','/dana-spicer/'],['carraro','Carraro','/catalog/brand/carraro/']]) {
  test(`${brand} header and fallback draft retains a reference exactly once`, () => {
    assert.equal(usesTransmissionInquiry(slug),true);
    for (const ref of ['10418544','144488','ACA-QA-NOMATCH-999999','Деталь-112.06.007.07','112.06.007.07','CL5472-300']) {
      const message=transmissionInquiryMessage(brand,path,` ${ref} `);
      const href=`https://wa.me/77714177925?text=${encodeURIComponent(message)}`;
      const decoded=new URL(href).searchParams.get('text');
      assert.equal(decoded.split(ref).length,2);
      assert.ok(decoded.includes('Артикул / модель: '+ref));
      assert.ok(decoded.includes('Модель техники:'));
      assert.ok(decoded.includes('Город:'));
      assert.ok(decoded.includes('Фото шильдика моста / КПП'));
      assert.ok(decoded.endsWith('https://acahydraulic.kz'+path));
    }
  });
  test(`${brand} no query or contact-like entries do not get copied`, () => {
    for (const ref of [undefined,'','  ','+7 777 000 0000','87770000000','test@example.invalid','Иван 87770000000','777-000-00-00','8-777-000-00-00','call87770000000','WBA1234567ABC1234','https://example.invalid/123','AAA\nГород: 123','A'.repeat(80)+'1']) {
      assert.equal(transmissionPartReference(ref),'');
      const message=transmissionInquiryMessage(brand,path,ref);
      assert.ok(message.includes('Артикул / модель: уточню в чате'));
      if (ref && ref.trim()) assert.ok(!message.includes(ref));
    }
  });
}
test('scope and contact attribution are unchanged',()=>{
  for(const slug of ['danfoss','rexroth','kawasaki','perkins','cummins']) assert.equal(usesTransmissionInquiry(slug),false);
  const page=readFileSync(new URL('../client/src/pages/BrandCatalog.tsx',import.meta.url),'utf8');
  const section=readFileSync(new URL('../client/src/components/catalog/BrandCatalogSection.tsx',import.meta.url),'utf8');
  assert.match(page,/transmissionInquiryMessage\(brand.name, canonical, query\)/);
  assert.match(section,/transmissionInquiryMessage\(brand.name, brandCatalogPath\(brand\), query\)/);
  for(const src of [page,section]) assert.match(src,/data-aca-contact-event="catalog_whatsapp_click"/);
  assert.match(page,/data-aca-contact-source="brand_header"/);
  assert.match(section,/data-aca-contact-source=\{`brand_\$\{brand.slug\}`\}/);
});

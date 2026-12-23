import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import test from 'node:test';
import {brandProductHref,brandProductKind,productsForBrand,selectBrandProducts,stockCatalogProducts} from '../shared/brand-catalog.mjs';

const rows=JSON.parse(fs.readFileSync('shared/stock-parts.json','utf8'));
const catalog=JSON.parse(fs.readFileSync('client/public/catalog-data/search-index.json','utf8'));
const stock=stockCatalogProducts(rows,catalog);
const fixtures=[
 {sku:'145283',brand:'Carraro',slug:'carraro',path:'/stock/145283/',photos:2,kind:'shafts',codes:[]},
 {sku:'212.06.624.31',brand:'Dana Spicer',slug:'dana-spicer',path:'/dana-spicer/212.06.624.31/',photos:3,kind:'shafts',codes:['212.06.624.14','212.06.610.14','749635']},
 {sku:'2113667N',brand:'Dana Spicer',slug:'dana-spicer',path:'/dana-spicer/2113667n/',photos:2,kind:'bearings',codes:['04696677','500-5670','48684']},
 {sku:'149703E',brand:'Carraro',slug:'carraro',path:'/stock/149703e/',photos:2,kind:'seals',codes:['133267','85825035','87313744','148307','6193408M1','149702']},
];
for(const item of fixtures){
 test(`${item.sku}: one existing record preserves its offer and canonical destination`,()=>{
  const source=rows.filter(row=>row[0]===item.sku);assert.equal(source.length,1);
  assert.equal(source[0][2],true);
  const media=source[0][3];assert(media);assert(media.title.includes(item.sku));assert(media.title.includes(item.brand));assert(media.seoTitle.includes('Казахстане'));
  assert(media.description.includes('Цена по запросу'));
  const product=stock.find(product=>product.sku===item.sku);assert.equal(brandProductHref(product),item.path);assert.equal(product.available,true);assert.equal(product.minPriceKzt,null);assert.equal(product.maxPriceKzt,null);assert.equal(product.fitment,null);
  assert.equal(product.ownerInventory.confirmedOn,'2026-11-12');
  assert.equal(product.imageUrl,media.photos[0][0]);
 });
 test(`${item.sku}: exact, compact and reference searches keep the original identity`,()=>{
  const brand={slug:item.slug,aliases:item.slug==='carraro'?['carraro']:['dana','spicer'],kind:'transmission'};
  const products=productsForBrand(catalog,stock,brand),product=products.find(product=>product.sku===item.sku);assert(product);
  assert.equal(brandProductKind(product,brand),item.kind);
  for(const query of [item.sku,item.sku.toLowerCase(),item.sku.replace(/[^a-z0-9]/gi,''),...item.codes]){
   const found=selectBrandProducts(products,brand,'?q='+encodeURIComponent(query)).filter(product=>product.sku===item.sku);
   assert.equal(found.length,1,query);assert.equal(brandProductHref(found[0]),item.path);
  }
  if(item.codes.length)assert.match(product.catalogDescription,/Взаимозаменяемость не подтверждена/);
 });
}
test('nine different local WebP photos replace placeholders with SKU-specific galleries',()=>{
 const digests=[];
 for(const item of fixtures){
  const media=rows.find(row=>row[0]===item.sku)[3];assert.equal(media.photos.length,item.photos);
  for(const [url,alt] of media.photos){
   assert(url.startsWith('/stock-images/'));assert(!/placeholder|og-image|illustrat/i.test(url));assert(alt.trim());
   const data=fs.readFileSync('client/public'+url);assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');assert(data.length>10000&&data.length<600000);
   digests.push(crypto.createHash('sha256').update(data).digest('hex'));
  }
 }
 assert.equal(digests.length,9);assert.equal(new Set(digests).size,9);
});
test('exact suffixes and catalogue identification are bounded to their evidence',()=>{
 const shaft=rows.find(row=>row[0]==='145283')[3];assert.match(shaft.detail,/REF 643487/);assert.match(shaft.detail,/TAB 7\.1/);assert.match(shaft.detail,/позиция 16/);assert.match(shaft.detail,/OUTPUT SHAFT 4WD/);assert.match(shaft.detail,/IN Made in India/);
 const dana=rows.find(row=>row[0]==='212.06.624.31')[3];assert.match(dana.title,/212\.06\.624\.31$/);assert.match(dana.detail,/Double Joint/);assert.match(dana.detail,/этикетке.*IT/);
 const race=rows.find(row=>row[0]==='2113667N')[3];assert.match(race.detail,/этикетке.*IT/);
 const seal=rows.find(row=>row[0]==='149703E')[3];assert.match(seal.title,/149703E$/);assert.match(seal.detail,/суффикс E/);
 for(const item of fixtures){const media=rows.find(row=>row[0]===item.sku)[3];assert.doesNotMatch(media.description+' '+media.detail,/\b\d+\s?(?:мм|mm|кг|kg)\b|гарантия \d|официальный дилер|оригинальн/i);}
});

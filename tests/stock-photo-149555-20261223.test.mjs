import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import test from 'node:test';
import {stockCatalogProducts,productsForBrand,selectBrandProducts,brandProductHref} from '../shared/brand-catalog.mjs';

const rows=JSON.parse(fs.readFileSync('shared/stock-parts.json','utf8'));
const catalog=JSON.parse(fs.readFileSync('client/public/catalog-data/search-index.json','utf8'));
const stock=stockCatalogProducts(rows,catalog);
const item=rows.find(row=>row[0]==='149555');

test('149555 keeps its existing identity and uses its own packaging label as primary',()=>{
 assert.equal(rows.filter(row=>row[0]==='149555').length,1);
 assert.equal(item[2],true);
 const media=item[3];assert.equal(media.title,'Корпус моста Carraro 149555');
 assert.equal(media.photos.length,3);assert.equal(media.photos[0][0],'/stock-images/carraro-149555-label.webp');
 assert.match(media.photos[0][1],/149555, IT Made in Italy/);
 for(const [,caption] of media.photos.slice(1)){assert.match(caption,/чёрный корпус 149555/);assert.match(caption,/жёлтая деталь/);}
 assert.doesNotMatch(JSON.stringify(media),/144488/);
 assert.match(media.detail,/этикетке упаковки/);assert.match(media.detail,/MS2-192/);assert.match(media.detail,/REF\. 149528, TAB\. 1\.0\.0/);assert.match(media.detail,/позиция 5/);
 assert.match(media.description,/Цена по запросу/);assert(media.description.length<=180);
 for(const [src] of media.photos)assert.equal(rows.filter(row=>JSON.stringify(row[3]||{}).includes(src)).length,1);
});

test('149555 historical lookup codes find one unchanged product URL without fitment or price claims',()=>{
 const brand={slug:'carraro',aliases:['carraro'],kind:'transmission'};
 const products=productsForBrand(catalog,stock,brand);
 for(const query of ['149555','642541','CA0149555']){
  const found=selectBrandProducts(products,brand,'?q='+query).filter(p=>p.sku==='149555');
  assert.equal(found.length,1);assert.equal(brandProductHref(found[0]),'/stock/149555/');
  assert.equal(found[0].available,true);assert.equal(found[0].minPriceKzt,null);assert.equal(found[0].maxPriceKzt,null);assert.equal(found[0].fitment,null);
 }
 assert.match(item[1],/Номера из прежнего описания для сверки: 642541, CA0149555/);
 assert.match(item[1],/Взаимозаменяемость не подтверждена/);
 assert(!selectBrandProducts(products,brand,'?q=144488').some(p=>p.sku==='149555'));
});

test('thirteen existing cards keep twenty-four distinct WebP originals',()=>{
 const skus=['145283','212.06.624.31','2113667N','149703E','112.06.007.07','211.24.625.03','68800','63421','68598','141259','148942','40639','149555'];
 const urls=[],hashes=[],hrefs=[];
 for(const sku of skus){
  const row=rows.find(r=>r[0]===sku);hrefs.push(brandProductHref(stock.find(p=>p.sku===sku)));
  for(const [src,alt] of row[3].photos){
   assert(alt);const bytes=fs.readFileSync('client/public'+src);assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
   urls.push(src);hashes.push(crypto.createHash('sha256').update(bytes).digest('hex'));
  }
 }
 assert.equal(urls.length,24);assert.equal(new Set(urls).size,24);assert.equal(new Set(hashes).size,24);assert.equal(new Set(hrefs).size,13);
});

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import test from 'node:test';
import {stockCatalogProducts,productsForBrand,selectBrandProducts,brandProductHref} from '../shared/brand-catalog.mjs';
const rows=JSON.parse(fs.readFileSync('shared/stock-parts.json','utf8'));
const catalog=JSON.parse(fs.readFileSync('client/public/catalog-data/search-index.json','utf8'));
const stock=stockCatalogProducts(rows,catalog);
const fixtures=[
 ['112.06.007.07','dana-spicer',1,['565998']],['211.24.625.03','dana-spicer',1,['745159','6921030']],
 ['68800','carraro',1,['068800','68768','63464','68393','148669']],['63421','carraro',3,['64174','66993']],
 ['68598','carraro',2,['068598']],['141259','carraro',2,[]],['148942','carraro',1,[]],['40639','carraro',1,[]],
];
for(const [sku,slug,count,codes] of fixtures)test(`${sku}: existing identity, honest reference search and real photos`,()=>{
 const found=rows.filter(row=>row[0]===sku);assert.equal(found.length,1);const row=found[0],media=row[3];assert(media);assert.equal(row[2],true);assert.equal(media.photos.length,count);
 assert(media.title.includes(sku));assert.match(media.description,/цена по запросу/i);assert(media.description.length<=180);assert(media.seoTitle.includes('Казахстане'));
 const brand={slug,aliases:slug==='carraro'?['carraro']:['dana','spicer'],kind:'transmission'},products=productsForBrand(catalog,stock,brand);
 const href=(slug==='carraro'?'/stock/':'/dana-spicer/')+sku.toLowerCase()+'/';
 for(const query of [sku,sku.replace(/[^a-z0-9]/gi,''),...codes]){const result=selectBrandProducts(products,brand,'?q='+query).filter(product=>product.sku===sku);assert.equal(result.length,1,query);assert.equal(brandProductHref(result[0]),href);assert.equal(result[0].imageUrl,media.photos[0][0]);assert.equal(result[0].available,true);assert.equal(result[0].minPriceKzt,null);assert.equal(result[0].maxPriceKzt,null);assert.equal(result[0].fitment,null);}
 for(const [url,alt] of media.photos){assert(url.startsWith('/stock-images/'));assert(alt);const bytes=fs.readFileSync('client/public'+url);assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');assert(bytes.length>10000&&bytes.length<600000);}
});
test('68598 accepts its evidenced zero-padded number and never retains the wrong kit number',()=>{
 const row=rows.find(row=>row[0]==='68598');assert.doesNotMatch(JSON.stringify(row),/0?68347/);
 const brand={slug:'carraro',aliases:['carraro'],kind:'transmission'},products=productsForBrand(catalog,stock,brand);
 assert.equal(selectBrandProducts(products,brand,'?q=068598').filter(p=>p.sku==='68598').length,1);
 for(const query of ['68347','068347'])assert(!selectBrandProducts(products,brand,'?q='+query).some(p=>p.sku==='68598'));
 assert.doesNotMatch(JSON.stringify(rows.find(row=>row[0]==='63421')),/063421/);
 assert(!selectBrandProducts(products,brand,'?q=063421').some(p=>p.sku==='63421'));
});
test('68800 is a kit; ring and cover references do not promise inclusion or interchangeability',()=>{
 const row=rows.find(row=>row[0]==='68800');assert.match(row[3].title,/Комплект вторичного вала/);assert.match(row[3].title,/068800/);assert.match(row[3].detail,/024733/);assert.match(row[3].detail,/391321/);assert.match(row[3].detail,/отдельно/);assert.match(row[1],/Взаимозаменяемость не подтверждена/);assert.doesNotMatch(JSON.stringify(row),/ТОЛЬКО|2шт|устанавливается|входят в комплект|включены/);
});
test('component and assembly retain separate destinations and do not share the new photograph',()=>{
 const component=stock.find(p=>p.sku==='112.06.007.07'),assembly=stock.find(p=>p.sku==='212.06.707.07');assert(component.imageUrl);assert.notEqual(brandProductHref(component),brandProductHref(assembly));assert.notEqual(component.imageUrl,assembly.imageUrl);assert(!JSON.stringify(rows.find(r=>r[0]==='212.06.707.07')).includes(component.imageUrl));
 const rod=stock.find(p=>p.sku==='211.24.625.03');for(const code of ['211.24.625.01','211.24.625.04']){const neighbor=stock.find(p=>p.sku===code);assert.notEqual(brandProductHref(rod),brandProductHref(neighbor));assert.notEqual(rod.imageUrl,neighbor.imageUrl);}
});
test('all twelve updated cards contain twenty-one different real images',()=>{
 const all=[...fixtures.map(x=>x[0]),'145283','212.06.624.31','2113667N','149703E'],urls=[],hashes=[];
 for(const sku of all){const row=rows.find(r=>r[0]===sku);assert(row[3]);for(const [url] of row[3].photos){urls.push(url);hashes.push(crypto.createHash('sha256').update(fs.readFileSync('client/public'+url)).digest('hex'));}}
 assert.equal(urls.length,21);assert.equal(new Set(urls).size,21);assert.equal(new Set(hashes).size,21);assert.equal(new Set(all.map(sku=>brandProductHref(stock.find(p=>p.sku===sku)))).size,12);
});

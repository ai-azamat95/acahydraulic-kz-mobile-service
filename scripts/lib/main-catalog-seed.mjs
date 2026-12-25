import fs from 'node:fs';
import path from 'node:path';
import stock from '../../shared/stock-parts.json' with {type:'json'};
import {stockCatalogProducts,productsForBrand} from '../../shared/brand-catalog.mjs';
import {catalogBrandLandings,extractBrandSlugs,extractModelLandings,landingSearchText} from './catalog-landings.mjs';
let seed;
export function getMainCatalogSeed(){
  if(seed)return seed;
  const directory=path.resolve('dist/public/catalog-data');
  const manifest=JSON.parse(fs.readFileSync(path.join(directory,'manifest.json'),'utf8'));
  const categorySummary=JSON.parse(fs.readFileSync(path.join(directory,manifest.categorySummaryFile||'category-summary.json'),'utf8'));
  const products=JSON.parse(fs.readFileSync(path.join(directory,manifest.indexFile||'search-index.json'),'utf8'));
  const brandCounts={},models=new Map();
  for(const product of products){const text=landingSearchText(product);
    for(const slug of extractBrandSlugs(text))brandCounts[slug]=(brandCounts[slug]||0)+1;
    for(const model of extractModelLandings(text)){const current=models.get(model.slug);models.set(model.slug,{...model,count:(current?.count||0)+1});}
  }
  const stockProducts=stockCatalogProducts(stock,products);
  for(const brand of catalogBrandLandings.filter(b=>['dana-spicer','carraro'].includes(b.slug)))brandCounts[brand.slug]=productsForBrand(products,stockProducts,brand).length;
  const modelStats=[...models.values()].filter(m=>m.count>=8).sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label));
  return seed={productCount:manifest.productCount,categorySummary,directory:{brandCounts,models:modelStats}};
}

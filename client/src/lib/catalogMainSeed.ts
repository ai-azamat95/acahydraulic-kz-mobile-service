import {createContext} from 'react';
import type {CatalogCategorySummary} from '@/hooks/useCatalogProducts';
import type {DirectoryModel} from '@shared/catalog-directory.mjs';
export type CatalogMainSeed={productCount:number;categorySummary:CatalogCategorySummary;directory?:{brandCounts:Record<string,number>;models:DirectoryModel[]}};
export const CatalogMainBuildContext=createContext<CatalogMainSeed|null>(null);
export function readCatalogMainSeed():CatalogMainSeed|null{
  if(typeof document==='undefined')return null;
  try{
    const text=document.getElementById('aca-main-catalog-seed')?.textContent;
    if(!text)return null;
    const value=JSON.parse(text);
    return Number.isInteger(value.productCount)&&value.categorySummary&&typeof value.categorySummary==='object'?value:null;
  }catch{return null;}
}

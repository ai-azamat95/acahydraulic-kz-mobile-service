import i18n from '@/i18n';
import { configureMainText } from './mainText';
import type { MainLocale } from '@shared/main-locales.mjs';

export function bindMainLocale(locale:MainLocale){
  const t=i18n.getFixedT(locale,'main');
  return configureMainText(locale,(source,values)=>t(source,{...values,keySeparator:false,nsSeparator:false,defaultValue:source}) as string);
}
export async function initializeMainLocale(locale:MainLocale){
  if(locale==='en')i18n.addResourceBundle('en','main',(await import('@/locales/en/main.json')).default);
  if(locale==='kk')i18n.addResourceBundle('kk','main',(await import('@/locales/kk/main.json')).default);
  if(locale==='zh')i18n.addResourceBundle('zh','main',(await import('@/locales/zh/main.json')).default);
  bindMainLocale(locale);
}

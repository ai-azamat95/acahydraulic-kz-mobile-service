export const mainLocales = Object.freeze(['ru', 'kk', 'en', 'zh']);
export const mainLocaleTags = Object.freeze({ru:'ru',kk:'kk',en:'en',zh:'zh-CN'});
export const mainLocaleNames = Object.freeze({ru:'Русский',kk:'Қазақша',en:'English',zh:'中文'});
export const mainPagePaths = Object.freeze(['/', '/services/', '/catalog/', '/cases/', '/about/', '/contacts/', '/services/mobile-repair/', '/suppliers/']);

export function mainLocalePath(value) {
  const input=String(value || '/');
  const suffix=input.match(/[?#][\s\S]*$/)?.[0] || '';
  const raw=input.slice(0,input.length-suffix.length) || '/';
  const match=raw.match(/^\/(en|kk|zh)(?=\/|$)/);
  const locale=match?.[1] || 'ru';
  const base=(match ? raw.slice(match[0].length) : raw).replace(/\/+$/,'') || '/';
  return {locale,path:base==='/'?'/':base+'/',suffix};
}

export function mainLocaleHref(value, locale='ru') {
  if(!mainLocales.includes(locale))throw new Error('unsupported_main_locale');
  if(typeof value!=='string'||!value.startsWith('/')||value.startsWith('//'))return value;
  const parsed=mainLocalePath(value);
  if(!mainPagePaths.includes(parsed.path))return value;
  return (locale==='ru'?'':'/'+locale)+(parsed.path==='/'?'/':parsed.path)+parsed.suffix;
}

export function mainLocaleAlternates(value) {
  const {path}=mainLocalePath(value);
  return mainPagePaths.includes(path)?mainLocales.map(locale=>({locale,lang:mainLocaleTags[locale],path:mainLocaleHref(path,locale)})):[];
}

// Preserve incoming campaign parameters when a new search replaces the query.
// Brand and product routes retain their original, unprefixed addresses.
export function mainSearchHref(value, locale, currentSearch='') {
  const localized=mainLocaleHref(value,locale);
  if(typeof localized!=='string'||!localized.startsWith('/')||localized.startsWith('//'))return localized;
  const url=new URL(localized,'https://acahydraulic.kz');
  for(const [key,val] of new URLSearchParams(currentSearch)){
    if(!['q','page','category','brand','model','type'].includes(key)&&!url.searchParams.has(key))url.searchParams.append(key,val);
  }
  return url.pathname+url.search+url.hash;
}

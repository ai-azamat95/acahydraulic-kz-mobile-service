import { mainLocaleHref, mainLocalePath, type MainLocale } from '@shared/main-locales.mjs';

type TextTranslator=(source:string,values?:Record<string,unknown>)=>string;
let activeLocale:MainLocale='ru';
const sourceText:TextTranslator=(source,values)=>values?source.replace(/\{\{(\w+)\}\}/g,(token,key)=>Object.prototype.hasOwnProperty.call(values,key)?String(values[key]):token):source;
let translate:TextTranslator=sourceText;

// The standalone Russian brand runtime keeps this small source-text adapter.
// The app/static renderer bind it to the existing i18next main namespace.
export function configureMainText(locale:MainLocale,translator:TextTranslator=sourceText) {
  const previous={locale:activeLocale,translate};
  activeLocale=locale;translate=translator;
  return ()=>{activeLocale=previous.locale;translate=previous.translate;};
}
export function currentMainLocale(){return activeLocale;}
export function tr(value:string,values?:Record<string,unknown>):string;
export function tr<T>(value:T,values?:Record<string,unknown>):T;
export function tr(value:unknown,values?:Record<string,unknown>){return typeof value==='string'?translate(value,values):value;}
export function mainHref(value:string){return mainLocaleHref(value,activeLocale);}
export function mainBasePath(value:string){return mainLocalePath(value).path.replace(/\/$/,'')||'/';}

export function contactHref(value:string){
  if(!value.startsWith('https://wa.me/77714177925'))return value;
  const url=new URL(value),text=url.searchParams.get('text');
  if(url.origin!=='https://wa.me'||url.pathname!=='/77714177925')return value;
  if(!text)return value;
  let translated=tr(text);
  if(translated===text){
    const compact=text.trim().replace(/\s+/g,' ');
    translated=tr(compact);
    if(translated===compact)return value;
  }
  url.searchParams.set('text',translated);return url.href;
}
export function localizedHref(value:string):string;
export function localizedHref<T>(value:T):T;
export function localizedHref(value:unknown){return typeof value==='string'?contactHref(mainHref(value)):value;}

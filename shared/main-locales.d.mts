export type MainLocale='ru'|'kk'|'en'|'zh';
export const mainLocales:readonly MainLocale[];
export const mainLocaleTags:Readonly<Record<MainLocale,string>>;
export const mainLocaleNames:Readonly<Record<MainLocale,string>>;
export const mainPagePaths:readonly string[];
export function mainLocalePath(value:string):{locale:MainLocale;path:string;suffix:string};
export function mainLocaleHref(value:string,locale?:MainLocale):string;
export function mainLocaleAlternates(value:string):Array<{locale:MainLocale;lang:string;path:string}>;
export function mainSearchHref(value:string,locale:MainLocale,currentSearch?:string):string;

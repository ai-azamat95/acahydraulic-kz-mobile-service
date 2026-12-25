import { Link as RouterLink } from 'wouter';
import type { ComponentProps } from 'react';
import { mainPagePaths, mainLocalePath } from '@shared/main-locales.mjs';
import { currentMainLocale, mainHref, tr } from '@/lib/mainText';

type MainLinkProps=Omit<ComponentProps<'a'>,'href'|'className'> & {href:string;className?:string|((active:boolean)=>string);replace?:boolean;state?:unknown};
export function Link(props:MainLinkProps){
  const href=mainHref(props.href || '/');
  const outside=currentMainLocale()!=='ru' && href.startsWith('/') && !mainPagePaths.includes(mainLocalePath(href).path);
  if(outside){
    const {className,replace:_,state:__,...rest}=props;
    return <a {...rest as any} href={href} hrefLang="ru" title={props.title||tr('Страница на русском языке')} className={typeof className==='function'?className(false):className} />;
  }
  return <RouterLink {...props} href={href} />;
}

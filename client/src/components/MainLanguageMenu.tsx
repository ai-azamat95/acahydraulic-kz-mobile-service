import {useLocation,useSearch} from 'wouter';
import {mainLocaleNames,mainLocaleHref,mainLocalePath,mainPagePaths,mainLocales} from '@shared/main-locales.mjs';
import {currentMainLocale,tr,mainHref} from '@/lib/mainText';

export function MainLanguageLinks(){
  const [location]=useLocation();
  const search=useSearch();
  const parsed=mainLocalePath(location);
  const path=mainPagePaths.includes(parsed.path)?location+(search?'?'+search:'')+(typeof window==='undefined'?'':window.location.hash):'/';
  return <nav className="main-language-links" aria-label={tr('Язык основных разделов')}>
    {mainLocales.map(locale=><a key={locale} href={mainLocaleHref(path,locale)} lang={locale==='zh'?'zh-CN':locale} hrefLang={locale==='zh'?'zh-CN':locale} aria-current={currentMainLocale()===locale?'page':undefined}>{mainLocaleNames[locale]}</a>)}
  </nav>;
}
export function MainLanguageMenu(){
  return <details className="main-language-menu"><summary aria-label={tr('Выбрать язык')}>{currentMainLocale()==='zh'?'中文':currentMainLocale()==='kk'?'KZ':currentMainLocale().toUpperCase()}</summary><div className="main-language-popover"><MainLanguageLinks /></div></details>;
}
export function MainSectionsMenu(){
  return <details className="main-sections-menu"><summary>{tr('Разделы')}</summary><div className="main-language-popover">
    <MainLanguageLinks />
    <nav aria-label={tr('Основные разделы')}>
      {[['/','Главная'],['/services/','Услуги'],['/catalog/','Каталог'],['/cases/','Наши работы'],['/about/','О компании'],['/contacts/','Контакты'],['/sitemap/','Все разделы сайта']].map(([href,label])=><a key={href} href={mainHref(href)}>{tr(label)}</a>)}
    </nav>
  </div></details>;
}

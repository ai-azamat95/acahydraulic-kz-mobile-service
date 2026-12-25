import {useLocation} from 'wouter';
import {Link} from '@/components/MainLink';
import {MainSectionsMenu} from './MainLanguageMenu';
import {mainBasePath,mainHref,tr} from '@/lib/mainText';
import {mainLocalePath,mainPagePaths} from '@shared/main-locales.mjs';
import content from '@shared/supplier-contact.json';

export default function SiteQuickNav(){
  const [location]=useLocation(),basePath=mainBasePath(location);
  const onHome=basePath==='/',onCatalog=basePath==='/catalog'||basePath.startsWith('/catalog/')||['/dana-spicer','/parker'].includes(basePath);
  const locale=mainLocalePath(location).locale,t=content.locales[locale];
  return <nav aria-label={tr('Быстрые переходы')} className={`aca-quick-nav ${onHome?'site-quick-nav-home relative font-sans':onCatalog?'site-quick-nav-catalog relative':'fixed inset-x-0 top-0'} z-[60] h-12 border-b border-white/15 bg-[#101010] text-white`}>
    <div className="container mx-auto flex h-full items-center gap-2 px-4 text-sm font-semibold sm:gap-4">
      <Link href={mainHref('/')} className="aca-quick-nav__home" aria-current={onHome?'page':undefined}>{t.home}</Link>
      <Link href={mainHref('/catalog/')} aria-current={onCatalog?'page':undefined}>{t.catalog}</Link>
      {mainPagePaths.includes(mainLocalePath(location).path)?<MainSectionsMenu/>:<Link href="/sitemap/" aria-label={t.sections}>{t.sections}</Link>}
      <a href={t.path} className="aca-quick-nav__supplier"><strong>{t.suppliers}</strong>{locale==='ru'&&<small>供应商 · Suppliers</small>}</a>
    </div>
  </nav>;
}

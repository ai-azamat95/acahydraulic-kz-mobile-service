import {Helmet} from 'react-helmet-async';
import {SEO} from '@/components/SEO';
import WeChatContact from '@/components/WeChatContact';
import content from '@shared/supplier-contact.json';
import {currentMainLocale,mainHref} from '@/lib/mainText';

/** Direct contact only. No intake form, submission handler or account service. */
export default function Suppliers(){
  const locale=currentMainLocale(),t=content.locales[locale];
  return <main className="supplier-page" lang={t.lang}>
    <SEO title={t.seoTitle} titleMaxLength={120} description={t.description} canonical={t.path} language={t.lang}
      schema={{'@context':'https://schema.org','@type':'WebPage',url:`https://acahydraulic.kz${t.path}`,name:t.heading,inLanguage:t.lang}}/>
    <Helmet>{Object.values(content.locales).map(item=><link key={item.lang} rel="alternate" hrefLang={item.lang} href={`https://acahydraulic.kz${item.path}`}/>)}<link rel="alternate" hrefLang="x-default" href="https://acahydraulic.kz/suppliers/"/></Helmet>
    <header className="supplier-header"><a href={mainHref('/')} aria-label="ACA Hydraulic"><img src="/images/home/aca-hydraulic-reference.svg" alt="ACA Hydraulic" width="124" height="32"/></a>
      <nav aria-label={t.language}>{content.languageOrder.map(key=>{const item=content.locales[key as keyof typeof content.locales];return <a key={key} href={item.path} hrefLang={item.lang} lang={item.lang} aria-current={key===locale?'page':undefined}>{item.label}</a>;})}</nav>
    </header>
    <section className="supplier-heading"><p>ACA Hydraulic · {t.market}</p><h1>{t.heading}</h1><p>{t.intro}</p></section>
    <div className="supplier-columns"><WeChatContact/><section className="supplier-direct"><h2>{t.directTitle}</h2><p>{t.contactHint}</p>
      {/* Supplier outreach uses the existing managed-link opt-out from customer lead intent. */}
      <a href="https://wa.me/77714177925" data-aca-contact-managed="react" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a href="mailto:info@acahydraulic.kz">info@acahydraulic.kz</a>
      <p className="supplier-note">{t.channelHint}</p>
    </section></div>
  </main>;
}

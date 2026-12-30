import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {mainLocales,mainLocaleTags,mainPagePaths,mainLocaleHref} from '../shared/main-locales.mjs';

const read=href=>fs.readFileSync(`dist/public${href}index.html`,'utf8');
const canonical=html=>[...html.matchAll(/<link\b(?=[^>]*rel="canonical")(?=[^>]*href="([^"]+)")[^>]*>/g)].map(m=>m[1]);
const alternatives=html=>[...html.matchAll(/<link\b(?=[^>]*rel="alternate")(?=[^>]*hrefLang="([^"]+)")(?=[^>]*href="([^"]+)")[^>]*>/g)].map(m=>[m[1],m[2]]);
test('all 32 main documents have distinct SEO titles',()=>{
  const seen=new Map();
  for(const page of mainPagePaths)for(const locale of mainLocales){
    const href=mainLocaleHref(page,locale);
    const head=read(href).match(/<head\b[^>]*>([\s\S]*?)<\/head>/)?.[1];
    assert(head,`${href} needs a document head`);
    const titles=[...head.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/g)].map(match=>match[1].replace(/\s+/g,' ').trim().toLowerCase());
    assert.equal(titles.length,1,href);
    assert(titles[0],`${href} needs a non-empty title`);
    assert(!seen.has(titles[0]),`${href} duplicates the title on ${seen.get(titles[0])}`);
    seen.set(titles[0],href);
  }
  assert.equal(seen.size,32);
});
test('all 32 main documents have a readable single heading, self canonical and reciprocal language links',()=>{
  for(const page of mainPagePaths)for(const locale of mainLocales){
    const href=mainLocaleHref(page,locale),html=read(href);
    assert.match(html,new RegExp(`<html lang="${mainLocaleTags[locale]}"`),href);
    assert.equal((html.match(/<h1\b/g)||[]).length,1,href);
    assert.deepEqual(canonical(html),[`https://acahydraulic.kz${href}`],href);
    const expected=mainLocales.map(l=>[mainLocaleTags[l],`https://acahydraulic.kz${mainLocaleHref(page,l)}`]);
    expected.push(['x-default',`https://acahydraulic.kz${page}`]);
    assert.deepEqual(alternatives(html).sort(),expected.sort(),href);
    assert.match(html,/<title\b[^>]*>[^<]+<\/title>/);assert.match(html,/<meta[^>]*name="description"[^>]*content="[^"]+"/);
    const meta=key=>[...html.matchAll(new RegExp(`<meta\\b(?=[^>]*(?:name|property)="${key}")(?=[^>]*content="([^"]+)")[^>]*>`,'g'))].map(m=>m[1]);
    assert.equal(meta('og:title').length,1,href);assert.equal(meta('og:description').length,1,href);
    assert.deepEqual(meta('og:url'),[`https://acahydraulic.kz${href}`],href);
    assert.deepEqual(meta('og:locale'),[{ru:'ru_RU',kk:'kk_KZ',en:'en_US',zh:'zh_CN'}[locale]],href);
    assert.deepEqual(meta('og:description'),meta('description'),href);
    assert(!/<meta\b(?=[^>]*name="robots")(?=[^>]*content="[^"]*noindex)[^>]*>/.test(html),href);
    const scripts=[...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
    assert(scripts.length>0,href);
    if(page==='/catalog/'){
      const collection=scripts.find(s=>s['@type']==='CollectionPage');
      assert.equal(collection.url,`https://acahydraulic.kz${href}`);
      assert.equal(collection.inLanguage,mainLocaleTags[locale]);
      assert(collection.mainEntity.numberOfItems>0);
      assert.equal(collection.mainEntity.numberOfItems,collection.mainEntity.itemListElement.length);
      for(const item of collection.mainEntity.itemListElement)assert(item.url.startsWith(`https://acahydraulic.kz${href}#section-`),'real category anchors');
    }
  }
});
test('each main route family has distinct localized social titles and descriptions',()=>{
  for(const page of mainPagePaths){
    for(const property of ['og:title','og:description']){
      const values=mainLocales.map(locale=>read(mainLocaleHref(page,locale)).match(new RegExp(`<meta\\b(?=[^>]*property="${property}")(?=[^>]*content="([^"]+)")[^>]*>`))?.[1]);
      assert(values.every(Boolean),page);assert.equal(new Set(values).size,4,`${page} ${property}`);
    }
  }
});
test('the existing Russian bulldozer Ads landing retains a full static document and its working-entry CTA',()=>{
  const html=read('/services/bulldozer-repair/');
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.deepEqual(canonical(html),['https://acahydraulic.kz/services/bulldozer-repair/']);
  assert.match(html,/бульдозеров/);
  const expectedText = [
    'Здравствуйте! Нужна диагностика гидравлики бульдозера.',
    'Модель техники: ____',
    'Город / объект: ____',
    'Неисправность: ____',
    'Фото шильдика приложу в чате.',
  ].join('\n');
  for (const label of ['Заказать диагностику', 'Заказать выезд инженера']) {
    const links = [...html.matchAll(new RegExp(`<a\\b([^>]*)>\\s*${label}\\s*</a>`, 'g'))];
    assert.equal(links.length, 1, `${label}: exactly one native link`);
    const attrs = links[0][1];
    const href = attrs.match(/\bhref="([^"]+)"/)?.[1];
    assert(href, `${label}: native href required`);
    const url = new URL(href);
    assert.equal(url.origin, 'https://wa.me');
    assert.equal(url.pathname, '/77714177925');
    assert.deepEqual([...url.searchParams.keys()], ['text']);
    assert.equal(url.searchParams.get('text'), expectedText);
    assert.match(attrs, /\btarget="_blank"/);
    assert.match(attrs, /\brel="[^"]*noopener/);
    assert.match(attrs, /\brel="[^"]*\bnoreferrer\b/);
  }
  assert(html.includes('href="tel:+77714177925"'));
});
test('main language sitemap has only the seven translated route families and uses real language links',()=>{
  const sitemap=fs.readFileSync('dist/public/sitemap-main-locales.xml','utf8');
  const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.deepEqual(urls.sort(),mainPagePaths.filter(p=>p!=='/suppliers/').flatMap(p=>mainLocales.map(l=>`https://acahydraulic.kz${mainLocaleHref(p,l)}`)).sort());
  assert.equal(new Set(urls).size,28);assert(!sitemap.includes('<lastmod>'));
  assert(fs.readFileSync('dist/public/robots.txt','utf8').includes('Sitemap: https://acahydraulic.kz/sitemap-main-locales.xml'));
});
test('all four static catalogs include their page CSS before JavaScript, without duplicated stylesheet links',()=>{
  const sourceManifest=JSON.parse(fs.readFileSync('dist/public/.vite/manifest.json','utf8'));
  assert(sourceManifest['src/pages/Catalog.tsx'],'current Vite manifest required');
  let catalogStyles;
  for(const locale of mainLocales){
    const html=read(mainLocaleHref('/catalog/',locale));
    // The unchanged font link has a noscript fallback; check local app styles.
    const styles=[...html.matchAll(/<link\b(?=[^>]*rel="stylesheet")(?=[^>]*href="(\/[^"]+)")[^>]*>/g)].map(m=>m[1]);
    assert.equal(styles.length,new Set(styles).size,locale);
    const pageStyles=[...html.matchAll(/<link\b(?=[^>]*data-main-page-css)(?=[^>]*href="([^"]+)")[^>]*>/g)].map(m=>m[1]);
    assert(pageStyles.length>0,'catalog layout must not depend on JS');
    for(const href of pageStyles)assert(fs.existsSync(`dist/public${href}`),href);
    if(catalogStyles)assert.deepEqual(pageStyles,catalogStyles);else catalogStyles=pageStyles;
  }
});
test('existing Russian category, brand and stock pages do not inherit home language links',()=>{
  for(const href of ['/catalog/category/hydraulic-pumps/','/catalog/brand/danfoss/','/dana-spicer/','/stock/441509/','/cases/cat-330dl-teryaet-moshchnost-na-goryachuyu/','/cases/cat-325c-glokhnet-pod-nagruzkoy/']){
    const html=read(href);assert.deepEqual(alternatives(html),[],href);
    assert.doesNotMatch(html,/<link\b[^>]*hreflang=/i,href);
    assert.deepEqual(canonical(html),[`https://acahydraulic.kz${href}`]);
  }
});
test('translations preserve interpolation arguments and do not republish the old About equipment claims',()=>{
  for(const locale of ['en','kk','zh']){
    const data=JSON.parse(fs.readFileSync(`client/src/locales/${locale}/main.json`,'utf8'));
    for(const [source,target] of Object.entries(data))assert.deepEqual((target.match(/\{\{[^}]+\}\}/g)||[]).sort(),(source.match(/\{\{[^}]+\}\}/g)||[]).sort(),`${locale}: ${source}`);
  }
  for(const locale of mainLocales.filter(l=>l!=='ru')){const html=read(mainLocaleHref('/about/',locale));
    assert(!/Собственная мастерская|Оборудование для хромирования|Стенды для испытаний насосов/.test(html));
  }
  assert(!/Собственная мастерская|Оборудование для хромирования|Стенды для испытаний насосов/.test(read('/about/')));
  assert(read('/about/').includes('Дилерский центр и организация ремонта'));
  assert(read('/about/').includes('Согласование проверки агрегата'));
});

import fs from 'node:fs';
import catalogContentRevisions from '../shared/catalog-content-revisions.json' with { type: 'json' };
import catSale from '../shared/cat-432e-sale.json' with { type: 'json' };
import xcmgSale from '../shared/xcmg-xz200-pump-sale.json' with { type: 'json' };
import xcmgRepair from '../shared/xcmg-xz320e-repair-case.json' with { type: 'json' };
import huscoCase from '../shared/husco-hidromek-102b-case.json' with { type: 'json' };
import path from 'node:path';
import { compactSeoDescription, formatSeoTitle } from '../shared/seo-meta.mjs';
const { renderStaticPage } = await import(path.resolve('dist/seo-page-renderer.mjs'));

const outDir = path.resolve('dist/public');
const indexPath = path.join(outDir, 'index.html');
const sitemapPath = path.join(outDir, 'sitemap-cases.xml');
const baseUrl = 'https://acahydraulic.kz';

if (!fs.existsSync(indexPath)) {
  throw new Error(`Missing ${indexPath}. Run build first.`);
}

if (!fs.existsSync(sitemapPath)) {
  console.log('No sitemap-cases.xml found; skipping case route copies.');
  process.exit(0);
}

const indexHtml = fs.readFileSync(indexPath, 'utf8').replace(/<link\b(?=[^>]*\brel=["']alternate["'])(?=[^>]*\bhreflang=)[^>]*>\s*/gi, '');
const sitemap = fs.readFileSync(sitemapPath, 'utf8').replace(
  /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g,
  `<lastmod>${catalogContentRevisions.sitewideSeo.modifiedDate}</lastmod>`,
);
fs.writeFileSync(sitemapPath, sitemap);
const routes = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+\/([^<]*)<\/loc>/g)]
  .map((match) => match[1].replace(/^\/+|\/+$/g, ''))
  .filter((route) => route && !/\.[a-z0-9]+$/i.test(route));

const caseMeta = {
  [catSale.casePath.slice(1)]: { title: `${catSale.caseTitle} | ACA Hydraulic`, description: catSale.caseDescription },
  [xcmgSale.casePath.slice(1)]: { title: `${xcmgSale.caseTitle} | ACA Hydraulic`, description: xcmgSale.caseDescription },
  [xcmgRepair.casePath.slice(1)]: { title: `${xcmgRepair.seoTitle} | ACA Hydraulic`, description: xcmgRepair.description },
  [huscoCase.casePath.slice(1)]: { title: huscoCase.seoTitle, description: huscoCase.caseDescription },
  'cases/shantui-sd32-postavka-dvigatelya-cummins-nta855': {
    title: 'Двигатель Shantui SD32 Cummins NTA855: поставка и установка | ACA Hydraulic',
    description: 'Реальная продажа двигателя Cummins NTA855 для Shantui SD32: поставили в сборе с навесным оборудованием, установили и запустили бульдозер. Фото и видео ACA Hydraulic.',
  },
  'cases/postavka-zamena-gidronasosa': {
    title: 'Гидронасос с доставкой и заменой: SANY и Hitachi ZX160W | ACA Hydraulic',
    description: 'SANY SY365H: поставили K5V160DT, заменили насос и запустили экскаватор. Заказ HANDOK для Hitachi ZX160W ожидает поставки. Фото, видео, варианты насосов и расчёт работ.',
  },
  'projects': {
    title: 'Реальные ремонты спецтехники на видео | ACA Hydraulic',
    description: 'Реальные выездные ремонты ACA Hydraulic: Caterpillar, Hitachi, SANY, XCMG и другая спецтехника. Диагностика, ремонт и результат на видео.',
  },
  'cases': {
    title: 'Реальные кейсы ремонта спецтехники | ACA Hydraulic',
    description: 'Реальные ремонты и диагностика гидравлики спецтехники с видео процесса и результата. Выездная диагностика платная, стоимость согласуем до выезда.',
  },
  'cases/cat-330dl-teryaet-moshchnost-na-goryachuyu': {
    title: 'CAT 330DL теряет мощность на горячую | Реальный ремонт ACA Hydraulic',
    description: 'Реальный ремонт Caterpillar 330DL: после прогрева машина теряла мощность. Диагностика гидравлики и двигателя под нагрузкой, видео результата.',
  },
  'cases/sany-sy365h-gidravlika-na-goryachuyu': {
    title: 'SANY SY365H: рывки гидравлики на горячую | ACA Hydraulic',
    description: 'Реальный ремонт SANY SY365H: потеря мощности после прогрева и рывки стрелы. Диагностика гидравлики и электрики, видео процесса.',
  },
  'cases/hitachi-330-5g-plavaet-davlenie-strela-ryvkami': {
    title: 'Hitachi 330-5G: плавает давление, стрела рывками | ACA Hydraulic',
    description: 'Реальная диагностика Hitachi 330-5G: нестабильное давление, медленная работа и рывки стрелы. Выездной ремонт и видео процесса.',
  },
};

function escapeAttr(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

function replaceRootContent(html, content) {
  const opening = /<div\b[^>]*\bid=["']root["'][^>]*>/i.exec(html);
  if (!opening) throw new Error('The case page is missing its root container');
  const start = opening.index + opening[0].length;
  const divTags = /<\/?div\b[^>]*>/gi;
  divTags.lastIndex = start;
  let depth = 1;
  for (let tag; (tag = divTags.exec(html));) {
    depth += /^<\//.test(tag[0]) ? -1 : 1;
    if (depth === 0) return html.slice(0, start) + content + html.slice(tag.index);
  }
  throw new Error('The case page has an unclosed root container');
}

function setMeta(html, route) {
  const meta = caseMeta[route];
  if (!meta) return html;
  const canonical = `${baseUrl}/${route}/`;
  const rendered = renderStaticPage(route);
  if (rendered) {
    html = html.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '')
      .replace(/<meta(?=[^>]*\b(?:name|property)=["'](?:description|keywords|robots|language|author|og:[^"']+|twitter:[^"']+)["'])[^>]*>/gi, '')
      .replace(/<link(?=[^>]*\brel=["']canonical["'])[^>]*>/gi, '')
      .replace(/<script\b[^>]*\bdata-static-page-schema[^>]*>[\s\S]*?<\/script>/gi, '');
    html = html.replace('</head>', `${rendered.head}</head>`);
    return replaceRootContent(html, rendered.body);
  }
  const metaTitle = formatSeoTitle(meta.title);
  const metaDescription = compactSeoDescription(meta.description);
  html = html.replace(/<title\b[^>]*>.*?<\/title>/is, `<title data-rh="true">${metaTitle}</title>`);
  html = html.replace(/<meta(?=[^>]*\bname=["']description["'])[^>]*>/i, `<meta name="description" data-rh="true" content="${escapeAttr(metaDescription)}">`);
  // The root document is already managed by react-helmet and can contain
  // attributes before rel="canonical". Remove every existing canonical first
  // so generated route copies always expose exactly one route-specific URL.
  html = html.replace(/<link(?=[^>]*\brel=["']canonical["'])[^>]*>\s*/gi, '');
  html = html.replace('</head>', `<link data-rh="true" rel="canonical" href="${canonical}">\n</head>`);
  if (route === 'cases/postavka-zamena-gidronasosa') {
    const socialMeta = {
      'og:title': metaTitle, 'og:description': metaDescription, 'og:url': canonical,
      'og:image': `${baseUrl}/media/pump-cases/sany-sy365h.webp`,
      'og:image:type': 'image/webp',
      'twitter:title': metaTitle, 'twitter:description': metaDescription,
      'twitter:image': `${baseUrl}/media/pump-cases/sany-sy365h.webp`,
    };
    for (const [name, value] of Object.entries(socialMeta)) {
      const pattern = new RegExp(`<meta(?=[^>]*\\b(?:property|name)=["']${name}["'])[^>]*>`, 'i');
      html = html.replace(pattern, `<meta ${name.startsWith('og:') ? 'property' : 'name'}="${name}" content="${escapeAttr(value)}" data-rh="true">`);
    }
    html = html.replace(/<script\b[^>]*\bdata-static-page-schema[^>]*>[\s\S]*?<\/script>/gi, '');
    const pageSchema = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: meta.title,
      description: meta.description,
      inLanguage: 'ru-KZ',
      isPartOf: { '@id': `${baseUrl}/#website` },
    });
    html = html.replace('</head>', `<script type="application/ld+json" data-static-page-schema>${pageSchema}</script>\n</head>`);
    // Search crawlers and visitors without JavaScript receive the real case,
    // including the distinction between completed work and a pending order.
    html = replaceRootContent(html, `<main class="container mx-auto max-w-6xl px-4 py-12 text-white">
      <a href="/cases/">Все кейсы ACA Hydraulic</a>
      <a href="/catalog/">Каталог запчастей</a>
      <h1>Гидронасос — с подбором, доставкой и заменой</h1>
      <h2>SANY SY365H: K5V160DT, доставка, замена и запуск</h2>
      <p>Завершённый заказ: клиент заказал насос через ACA Hydraulic. Организовали поставку с доставкой, демонтировали старый насос, установили новый и запустили экскаватор.</p>
      <video controls playsinline preload="none" width="360" style="max-width:100%;height:auto" poster="/media/pump-cases/sany-sy365h.webp" src="/media/pump-cases/sany-pump-36s.mp4"></video>
      <p>Видео 36 секунд, без звука, этапы работ подписаны в кадре.</p>
      <h2>Hitachi ZX160W: заказ HANDOK ожидает поставки</h2>
      <p>На 17 сентября 2026 года клиент выбрал корейский HANDOK, оплатил заказ и ожидает поставки. Установка и запуск ещё не выполнены.</p>
      <h2>Варианты насосов под заказ</h2>
      <ul><li>K5V80DTP, Китай — 1 700 000 ₸.</li><li>HANDOK H5V80DTP-12T, Южная Корея — 2 530 000 ₸.</li></ul>
      <p>Стоимость указанного насоса. Комплектацию, итоговую стоимость, доставку, срок и состав работ подтверждаем в расчёте до оплаты. Эти цены не являются стоимостью ремонта под ключ.</p>
      <p>Совместимость проверяем по модели техники, шильдику, валу, фланцу, портам, вращению, регулятору и комплектации.</p>
      <nav aria-label="Продолжить подбор запчастей"><ul>
        <li><a href="/catalog/category/hydraulic-pumps?q=K5V160DT">Найти K5V160DT в запчастях</a></li>
        <li><a href="/catalog?q=K5V80DTP">Запчасти K5V80DTP</a></li>
        <li><a href="/catalog/handok-h5v80dtp-12t-ykskr-9k00-korean-hydraulic-pump/">HANDOK H5V80DTP-12T — цена и реальные фото</a></li>
        <li><a href="/catalog?q=ZX160W">Запчасти Hitachi ZX160W</a></li>
        <li><a href="/catalog/brand/sany/">Запчасти SANY</a></li>
        <li><a href="/catalog/category/pump-parts/">Запчасти гидронасосов</a></li>
      </ul></nav>
      <a href="https://wa.me/77714177925?text=${encodeURIComponent('Здравствуйте! Нужен насос с доставкой и заменой. Модель: __. Город: __. Пришлю шильдик.')}" rel="noopener noreferrer">Отправить шильдик в WhatsApp</a>
      <p><a href="tel:+77714177925">+7 771 417 79 25</a></p>
    </main>`);
  }
  return html;
}

for (const route of routes) {
  const routeDir = path.join(outDir, route);
  fs.mkdirSync(routeDir, { recursive: true });
  const html = setMeta(indexHtml, route);
  fs.writeFileSync(path.join(routeDir, 'index.html'), html, 'utf8');
}

console.log(`Created ${routes.length} static case route copies from sitemap-cases.xml`);

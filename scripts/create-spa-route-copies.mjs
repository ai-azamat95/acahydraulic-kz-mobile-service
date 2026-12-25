import catalogSections from "../shared/catalog-sections.json" with { type: "json" };
import catalogContentRevisions from "../shared/catalog-content-revisions.json" with { type: "json" };
import catPumpArticle from "../shared/cat-pump-repair-article.json" with { type: "json" };
import fs from 'node:fs';
import supplierContact from '../shared/supplier-contact.json' with { type: 'json' };
import {mainLocales,mainPagePaths,mainLocaleHref,mainLocalePath,mainLocaleTags} from '../shared/main-locales.mjs';
import path from 'node:path';
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { articles, articleForRoute, articleList, articleSchema, renderArticle } from './seo-article-content.mjs';
import { compactSeoDescription, formatSeoTitle } from '../shared/seo-meta.mjs';
import { buildBrandClient } from './build-brand-client.mjs';
import { mainPageStyles } from './lib/main-page-styles.mjs';

const outDir = path.resolve('dist/public');
const indexPath = path.join(outDir, 'index.html');
const sitemapPath = path.join(outDir, 'sitemap.xml');
const baseUrl = 'https://acahydraulic.kz';
await buildBrandClient();
await build({
  entryPoints: ['scripts/render-static-pages.tsx'],
  outfile: 'dist/seo-page-renderer.mjs',
  bundle: true, platform: 'node', format: 'esm', jsx: 'automatic',
  // Keep one React instance, but bundle Helmet's private dependencies for pnpm.
  banner: { js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);' },
  external: ['react', 'react-dom/*', 'wouter'],
  alias: {
    '@': path.resolve('client/src'),
    'react-helmet-async': createRequire(import.meta.url).resolve('react-helmet-async'),
  },
  define: { 'import.meta.env.BASE_URL': '"/"', 'import.meta.env.DEV': 'false' },
});
const { renderStaticPage } = await import(path.resolve('dist/seo-page-renderer.mjs'));
const localRepairContent = JSON.parse(fs.readFileSync(new URL('../shared/local-repair-content.json', import.meta.url), 'utf8'));
const serviceContent = JSON.parse(fs.readFileSync(new URL('../shared/service-content.json', import.meta.url), 'utf8'));
const serviceShowcase = JSON.parse(fs.readFileSync(new URL('../shared/service-showcase.json', import.meta.url), 'utf8'));
const serviceAssessment = JSON.parse(fs.readFileSync(new URL('../shared/service-assessment.json', import.meta.url), 'utf8'));
const catalogHomeSeo = JSON.parse(fs.readFileSync(new URL('../shared/catalog-home-seo.json', import.meta.url), 'utf8'));
const catalogLandings = JSON.parse(fs.readFileSync(new URL('../shared/catalog-landings.json', import.meta.url), 'utf8'));
const deliveryPolicy = JSON.parse(fs.readFileSync(new URL('../shared/delivery-and-returns.json', import.meta.url), 'utf8'));

if (!fs.existsSync(indexPath)) {
  throw new Error(`Missing ${indexPath}. Run build first.`);
}

// Rebuilding from an already rendered home must remain idempotent. Each page
// receives only the alternates supplied by its own renderer.
const indexHtml = fs.readFileSync(indexPath, 'utf8')
  .replace(/<link\b(?=[^>]*\brel=["']alternate["'])(?=[^>]*\bhreflang=)[^>]*>\s*/gi, '')
  .replace(/<link\b(?=[^>]*\bdata-main-page-css\b)[^>]*>\s*/gi, '');
const manifestPath = path.join(outDir, '.vite/manifest.json');
const pageManifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
let sitemap = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';
if (sitemap) {
  // Keep known content revisions for these entries, not the legacy common date.
  // Other routes retain their existing dates until their revisions are verified.
  const verifiedRouteDates = new Map([
    [`${baseUrl}/`, catalogContentRevisions.homepageContent.modifiedDate],
    [`${baseUrl}/blog/${catPumpArticle.slug}/`, catPumpArticle.modifiedDate],
    ...catalogContentRevisions.brandSearchSeo.siteRoutes.map(route =>
      [`${baseUrl}/${route}/`, catalogContentRevisions.brandSearchSeo.modifiedDate]),
    ...catalogContentRevisions.brandCatalogTemplate.siteRoutes.map(route =>
      [`${baseUrl}/${route}/`, catalogContentRevisions.brandCatalogTemplate.modifiedDate]),
  ]);
  sitemap = sitemap.replace(/<url>[\s\S]*?<\/url>/g, entry => {
    const url = entry.match(/<loc>([^<]*)<\/loc>/)?.[1];
    const verifiedDate = verifiedRouteDates.get(url);
    const date = verifiedDate ?? catalogContentRevisions.sitewideSeo.modifiedDate;
    if (/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/u.test(entry)) {
      return entry.replace(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/u, `<lastmod>${date}</lastmod>`);
    }
    return verifiedDate ? entry.replace('</loc>', `</loc><lastmod>${verifiedDate}</lastmod>`) : entry;
  });
}
for (const route of ['payment', 'offer', 'sitemap']) {
  if (!sitemap.includes(`<loc>${baseUrl}/${route}/</loc>`)) sitemap = sitemap.replace('</urlset>', `<url><loc>${baseUrl}/${route}/</loc></url>\n</urlset>`);
}
if (sitemap) fs.writeFileSync(sitemapPath, sitemap);
const locs = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+\/([^<]*)<\/loc>/g)].map((m) => m[1]);
const routes = new Set(['404', 'privacy', 'terms', 'payment', 'offer', 'delivery-and-returns', 'cart', 'checkout', ...Object.values(supplierContact.locales).map(item => item.path.replace(/^\/|\/$/g, ''))]);
for(const locale of mainLocales.filter(item=>item!=='ru'))for(const page of mainPagePaths)routes.add(mainLocaleHref(page,locale).replace(/^\/|\/$/g,''));

for (const raw of locs) {
  const route = raw.replace(/^\/+|\/+$/g, '');
  if (!route) continue;
  if (/\.[a-z0-9]+$/i.test(route)) continue;
  routes.add(route);
}

// JSON-backed guides are a source of truth for both the client router and
// static HTML. Add them even before a newly generated sitemap is deployed.
for (const article of articles) routes.add(`blog/${article.slug}`);

const missingArticleEntries = articles
  .filter((article) => !sitemap.includes(`<loc>${baseUrl}/blog/${article.slug}/</loc>`))
  .map((article) => `<url><loc>${baseUrl}/blog/${article.slug}/</loc><lastmod>${article.publishedDate}</lastmod></url>`)
  .join('\n');
if (missingArticleEntries && sitemap.includes('</urlset>')) {
  fs.writeFileSync(sitemapPath, sitemap.replace('</urlset>', `${missingArticleEntries}\n</urlset>`));
}

const explicitMeta = {
  '404': { title: 'Страница не найдена | ACA Hydraulic', description: 'Эта страница отсутствует. Перейдите на главную ACA Hydraulic.' },
  privacy: { title: 'Политика конфиденциальности | ACA Hydraulic', description: 'Обработка обращений и аналитика сайта ACA Hydraulic.' },
  terms: { title: 'Условия использования | ACA Hydraulic', description: 'Информация об услугах, расчёте стоимости и заявках на ремонт.' },
  'delivery-and-returns': { title: deliveryPolicy.title + ' | ACA Hydraulic', description: deliveryPolicy.description },
  payment: { title: 'Оплата заказа | ACA Hydraulic', description: 'Согласование заказа и оплата ТОО «ACA ГИДРАВЛИК СЕРВИС» в тенге.' },
  offer: { title: 'Публичная оферта | ACA Hydraulic', description: 'Условия заказа запчастей и работ у ТОО «ACA ГИДРАВЛИК СЕРВИС».' },
  cart: { title: 'Корзина | ACA Hydraulic', description: 'Корзина запчастей ACA Hydraulic.' },
  checkout: { title: 'Оформление заказа | ACA Hydraulic', description: 'Оформление заказа запчастей ACA Hydraulic.' },
  'parts/engines-complete': {
    title: 'Новые двигатели в сборе для спецтехники с установкой | ACA Hydraulic',
    description: 'Поставка новых двигателей в сборе по Казахстану: проверка по шильдику, комплектация, гарантия по договору, монтаж и запуск. Реальный кейс Cummins NTA855 для Shantui SD32.',
  },
  'parts/engines-complete/shantui-sd32-cummins-nta855-c360s10': {
    title: 'Двигатель Cummins NTA855-C360S10 для Shantui SD32 | ACA Hydraulic',
    description: 'Cummins NTA855-C360S10 для Shantui SD32 — 12 860 000 ₸ с доставкой по Казахстану. Новый двигатель в сборе под заказ, ожидание 3–14 дней. Монтаж отдельно. Реальный кейс.',
  },
  'parts/engines-complete/cummins': {
    title: 'Двигатели Cummins в сборе: QSB, N855, K19, QSK и X15 | ACA Hydraulic',
    description: 'Каталог двигателей Cummins в сборе для спецтехники: QSB, QSL, QSC, QSM11, N855, K19, QSK и X15. Подбор по шильдику и поставка по Казахстану.',
  },
  '': {
    title: 'Выездной ремонт гидравлики по Казахстану | ACA Hydraulic',
    description: 'Выездной ремонт гидравлики спецтехники по Казахстану по согласованию. Дилерский центр и офис: Астана, трасса Астана–Караганда, 81. Диагностика, согласование работ, ремонт и проверка результата.',
  },
  'regions/astana': {
    title: 'Ремонт гидравлики в Астане с выездом | ACA Hydraulic',
    description: 'Выездная диагностика гидравлики в Астане. Стоимость согласуем до выезда. Ремонт экскаваторов, погрузчиков и буровых на объекте. Дилерский центр и офис: трасса Астана–Караганда, 81.',
  },
  'services/excavator-repair': {
    title: 'Ремонт экскаваторов с выездом по Казахстану | ACA Hydraulic',
    description: 'Ремонт экскаваторов с выездом по Казахстану по согласованию. Дилерский центр и офис в Астане. Диагностика, смета и реальные кейсы CAT и SANY.',
  },
  services: {
    title: 'Услуги ремонта гидравлики спецтехники | ACA Hydraulic',
    description: 'Ремонт гидронасосов, гидромоторов, распределителей, цилиндров и выездной сервис спецтехники по Казахстану.',
  },
  catalog: {
    title: `${catalogHomeSeo.title} | ACA Hydraulic`,
    description: catalogHomeSeo.description,
  },
  about: {
    title: 'О компании ACA Hydraulic | Гидравлический сервис',
    description: 'ACA Hydraulic — сервис по ремонту гидравлики спецтехники с выездом на объект, документами для юрлиц и гарантией на работы.',
  },
  projects: {
    title: 'Проекты ремонта гидравлики спецтехники | ACA Hydraulic',
    description: 'Реальные проекты ACA Hydraulic: ремонт гидравлики фрез, бульдозеров, экскаваторов, буровых установок и промышленной техники.',
  },
  cases: {
    title: 'Кейсы ремонта спецтехники | ACA Hydraulic',
    description: 'Примеры диагностики и ремонта гидравлических систем спецтехники: причины поломок, решения, сроки и результаты.',
  },
  reviews: {
    title: 'Отзывы и источники о работе ACA Hydraulic',
    description: 'Отзывы клиентов, собственные кейсы и внешние упоминания ACA Hydraulic: как различать источники. Ссылки на работы и видео проверки после ремонта.',
  },
  blog: {
    title: 'Блог о ремонте гидравлики спецтехники | ACA Hydraulic',
    description: 'Практические статьи о диагностике, ремонте и обслуживании гидравлики экскаваторов, погрузчиков, буровых и дорожной техники.',
  },
  contacts: {
    title: 'Контакты ACA Hydraulic | Вызвать ремонт гидравлики',
    description: 'ACA Hydraulic: г. Астана, трасса Астана–Караганда, 81. Телефон и WhatsApp +7 (771) 417-79-25. Диагностика и ремонт гидравлики с выездом.',
  },
  corporate: {
    title: 'Корпоративное обслуживание спецтехники | ACA Hydraulic',
    description: 'B2B обслуживание парка спецтехники: диагностика, выездной ремонт гидравлики, договор, документы, приоритетный сервис.',
  },
  'services/mobile-repair': {
    title: 'Выездной ремонт гидравлики спецтехники по согласованию | ACA Hydraulic',
    description: 'Мобильный ремонт гидравлики экскаваторов, буровых, кранов и спецтехники на объекте. Выезд по Казахстану, диагностика, договор.',
  },
  'services/emergency-service': {
    title: 'Срочный ремонт гидравлики по согласованию | ACA Hydraulic',
    description: 'Экстренный выезд на аварийный ремонт гидравлики спецтехники. Помогаем сократить простой экскаваторов, буровых и дорожной техники.',
  },
  'services/hydraulic-pumps': {
    title: 'Ремонт гидронасосов экскаваторов в Астане | ACA Hydraulic',
    description: 'Диагностика и ремонт гидронасосов экскаваторов и спецтехники в Астане, выезд по Казахстану. Дефектовка, смета и проверка результата после ремонта.',
  },
  'services/hydraulic-motors': {
    title: 'Ремонт гидромоторов спецтехники | ACA Hydraulic',
    description: 'Ремонт гидромоторов хода, поворота и привода для экскаваторов, погрузчиков, буровых и промышленной техники.',
  },
  'services/hydraulic-valves': {
    title: 'Ремонт гидрораспределителей и клапанов | ACA Hydraulic',
    description: 'Диагностика и ремонт гидрораспределителей, клапанов, секций управления и гидравлических блоков спецтехники.',
  },
  'services/gnb-repair': {
    title: 'Ремонт ГНБ установок и гидравлики буровых | ACA Hydraulic',
    description: 'Ремонт гидравлики ГНБ установок, буровых машин, насосов, моторов и распределителей с выездом на объект.',
  },
};

const serviceNames = {
  'b2b-maintenance': 'Обслуживание парка спецтехники',
  'industrial-service': 'Промышленный гидравлический сервис',
  'excavator-repair': 'Ремонт гидравлики экскаваторов',
  'bulldozer-repair': 'Ремонт гидравлики бульдозеров',
  'loader-repair': 'Ремонт гидравлики погрузчиков',
  'grader-repair': 'Ремонт гидравлики автогрейдеров',
  'mining-loader-repair': 'Ремонт гидравлики шахтных погрузчиков',
  'mining-truck-repair': 'Ремонт гидравлики карьерных самосвалов',
  'manipulator-repair': 'Ремонт гидравлики манипуляторов',
  'wirtgen-repair': 'Ремонт гидравлики дорожных фрез Wirtgen',
  'drilling-repair': 'Ремонт гидравлики буровых установок',
  'piledriver-repair': 'Ремонт гидравлики сваебойных установок',
  'press-repair': 'Ремонт гидравлических прессов',
  'railway-repair': 'Ремонт гидравлики железнодорожной техники',
};

const cityNames = {
  astana: 'Астана', almaty: 'Алматы', karaganda: 'Караганда', atyrau: 'Атырау', aktau: 'Актау', shymkent: 'Шымкент', petropavlovsk: 'Петропавловск', semey: 'Семей', 'pavlodar-ekibastuz': 'Павлодар — Экибастуз', 'zhezkazgan-balkhash': 'Жезказган — Балхаш', kokshetau: 'Кокшетау', kostanay: 'Костанай',
};

const brandNames = {
  cat: 'Caterpillar CAT', komatsu: 'Komatsu', hitachi: 'Hitachi', hyundai: 'Hyundai', wirtgen: 'Wirtgen', shantui: 'Shantui', liebherr: 'Liebherr', volvo: 'Volvo',
};

const blogNames = {
  [catPumpArticle.slug]: catPumpArticle.title,
  'padaet-davlenie-gidravliki-ekskavatora': 'Падает давление гидравлики экскаватора',
  'stoimost-remonta-gidromotora-komatsu': 'Стоимость ремонта гидромотора Komatsu',
  'kak-opredelit-neispravnost-gidravliki': 'Как определить неисправность гидравлики',
  'remont-gidravliki-frezy-wirtgen-1500': 'Wirtgen 1500 не едет: диагностика хода',
  'kapitalnyy-remont-shantui-sd32': 'Ремонт SHANTUI SD32: диагностика гидравлики',
  'remont-gidravliki-liebherr-r950': 'Liebherr R950 теряет мощность: диагностика гидросистемы',
  'vosstanovlenie-gidromotora-volvo-ec380': 'Volvo EC380 не едет: диагностика хода',
};

const staticBlogArticles = {
  'blog/remont-gidravliki-frezy-wirtgen-1500': {
    headline: 'Wirtgen 1500 не едет: выездная диагностика хода и гидросистемы',
    description: 'Реальный выезд ACA Hydraulic на Wirtgen 1500: отсутствие нормального хода, проверка давления, электроклапанов, датчиков скорости и гидросистемы.',
    image: '/webdev-static-assets/wirtgen-1500-1.webp',
    datePublished: '2026-10-08',
    dateModified: '2026-10-11',
  },
  'blog/kapitalnyy-remont-shantui-sd32': {
    schemaType: 'BlogPosting',
    seoTitle: 'Ремонт SHANTUI SD32: дефектовка и объём работ',
    headline: 'Ремонт SHANTUI SD32: диагностика гидравлики перед капитальным ремонтом',
    description: 'Что проверить перед капремонтом SHANTUI SD32: гидравлику, насосы и клапаны. Как согласовать объём работ после дефектовки. Выездная диагностика платная.',
    image: '/webdev-static-assets/shantui-sd32-6.webp',
    datePublished: '2026-03-18',
    dateModified: '2026-09-26',
  },
  'blog/remont-gidravliki-liebherr-r950': {
    headline: 'Liebherr R950 теряет мощность: как диагностировать гидросистему и главный насос',
    description: 'Практическое руководство ACA Hydraulic: что проверять, если Liebherr R950 медленно работает, теряет усилие ковша или давление гидросистемы нестабильно.',
    datePublished: '2026-10-08',
    dateModified: '2026-10-11',
  },
  'blog/vosstanovlenie-gidromotora-volvo-ec380': {
    headline: 'Volvo EC380 не едет: как диагностировать гидромотор хода и гидросистему',
    description: 'Практическое руководство ACA Hydraulic: что проверять, если Volvo EC380 потерял ход, одна гусеница слабее или движение ухудшается после прогрева.',
    datePublished: '2026-10-08',
    dateModified: '2026-10-11',
  },
};

function staticBlogArticleSchema(article, canonical) {
  return {
    '@context': 'https://schema.org',
    '@type': article.schemaType ?? 'Article',
    '@id': `${canonical}#article`,
    headline: article.headline,
    description: article.description,
    image: article.image ? new URL(article.image, baseUrl).href : undefined,
    datePublished: article.datePublished,
    dateModified: article.dateModified,
    author: { '@id': `${baseUrl}/#business` },
    publisher: { '@id': `${baseUrl}/#business` },
    mainEntityOfPage: canonical,
    inLanguage: 'ru-KZ',
  };
}

function metaForRoute(route) {
  const article = articleForRoute(route);
  if (article) return { title: `${article.seoTitle ?? article.title} | ACA Hydraulic`, description: article.description };
  const staticBlogArticle = staticBlogArticles[route];
  if (staticBlogArticle) {
    return {
      title: `${staticBlogArticle.seoTitle ?? staticBlogArticle.headline} | ACA Hydraulic`,
      description: staticBlogArticle.description,
    };
  }
  if (route === 'services') return {
    title: 'Ремонт гидравлики с выездом по Казахстану | ACA Hydraulic',
    description: 'Выездной сервис гидравлики по Казахстану по согласованию. Дилерский центр и офис в Астане. Диагностика, смета, ремонт и проверка результата. Услуги и кейсы с видео.',
  };
  if (route.startsWith('services/') && serviceShowcase[route.split('/')[1]]) {
    return serviceShowcase[route.split('/')[1]];
  }
  if (serviceContent['/' + route]) return serviceContent['/' + route];
  if (explicitMeta[route]) return explicitMeta[route];
  if (route.startsWith('services/')) {
    const key = route.split('/')[1];
    const name = serviceNames[key] ?? 'Ремонт гидравлики спецтехники';
    return {
      title: `${name} | ACA Hydraulic`,
      description: `${name}: диагностика, выездной ремонт и восстановление гидравлических систем спецтехники по Казахстану. Работаем с юрлицами, документы, гарантия.`,
    };
  }
  if (route.startsWith('regions/')) {
    const key = route.split('/')[1];
    const city = cityNames[key] ?? key;
    return {
      title: `Ремонт гидравлики ${city} | Выездной сервис ACA Hydraulic`,
      description: `Ремонт гидравлики спецтехники в регионе ${city}: выездная диагностика, ремонт насосов, моторов, распределителей и аварийный сервис.`,
    };
  }
  if (route.startsWith('brands/')) {
    const key = route.split('/')[1];
    const brand = brandNames[key] ?? key.toUpperCase();
    return {
      title: `Ремонт гидравлики ${brand} | ACA Hydraulic`,
      description: `Диагностика и ремонт гидравлики спецтехники ${brand}: насосы, гидромоторы, распределители, цилиндры. Выездной сервис по Казахстану.`,
    };
  }
  if (route.startsWith('blog/')) {
    const key = route.split('/')[1];
    const name = blogNames[key] ?? 'Статья о ремонте гидравлики';
    return {
      title: `${name} | ACA Hydraulic`,
      description: `${name}: практические рекомендации ACA Hydraulic по диагностике, ремонту и обслуживанию гидравлики спецтехники.`,
    };
  }
  return explicitMeta[''];
}

function setTag(html, regex, replacement, beforeHead = '') {
  if (regex.test(html)) return html.replace(regex, replacement);
  return html.replace('</head>', `${beforeHead || replacement}\n</head>`);
}

function replaceRootContent(html, content) {
  const root = `<div id="root">${content}</div>`;
  if (html.includes('<div id="root"></div>')) {
    return html.replace('<div id="root"></div>', root);
  }
  return html.replace(
    /<div id="root">[\s\S]*?<\/div>\s*(?=<!-- Contact-intent tracker\.)/,
    `${root}\n\n    `,
  );
}

function escapeAttr(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function fallbackLinks(route) {
  if (route.startsWith('blog/')) {
    return [
      ['Ремонт гидронасосов экскаваторов', '/services/hydraulic-pumps/'],
      ['Ремонт гидромоторов', '/services/hydraulic-motors/'],
      ['Гидронасосы по OEM и модели', '/catalog/category/hydraulic-pumps/'],
      ['Гидромоторы для спецтехники', '/catalog/category/hydraulic-motors/'],
      ['Каталог запчастей ACA Hydraulic', '/catalog/'],
      ['Выездной ремонт гидравлики', '/services/mobile-repair/'],
      ['Контакты ACA Hydraulic', '/contacts/'],
    ];
  }
  if (route.startsWith('regions/')) {
    return [
      ['Выездной ремонт гидравлики', '/services/mobile-repair/'],
      ['Ремонт гидронасосов', '/services/hydraulic-pumps/'],
      ['Ремонт гидромоторов', '/services/hydraulic-motors/'],
      ['Все услуги', '/services/'],
    ];
  }
  return [
    ['Выездной ремонт гидравлики', '/services/mobile-repair/'],
    ['Ремонт гидронасосов', '/services/hydraulic-pumps/'],
    ['Ремонт гидромоторов', '/services/hydraulic-motors/'],
    ['Контакты ACA Hydraulic', '/contacts/'],
  ];
}

function staticFallback(route, meta, canonical) {
  if (route === 'catalog') {
    return `<main aria-label="Каталог запчастей"><a href="/">ACA Hydraulic</a>
      <h1>${escapeHtml(catalogHomeSeo.title)}</h1><p>${escapeHtml(catalogHomeSeo.description)}</p>
      <section><h2>Что нужно для точного подбора</h2><p>${escapeHtml(catalogHomeSeo.selection)}</p></section>
      <nav aria-label="Все разделы каталога"><h2>Каталог запчастей по узлам</h2>${catalogSections.map(section => `<section id="section-${section.id}" data-catalog-section="${section.id}"><h3>${escapeHtml(section.ru)}</h3><p>${escapeHtml(section.description.ru)}</p><ul>${section.id === 'engines' ? '<li><a href="/parts/engines-complete/">Двигатели в сборе</a></li>' : ''}${section.categories.map(id => catalogLandings.categories.find(item => item.id === id)).map(item => `<li><a href="/catalog/category/${item.id}/">${escapeHtml(item.title)}</a><p>${escapeHtml(item.intro)}</p></li>`).join('')}</ul></section>`).join('')}</nav>
      <section><h2>Двигатели в сборе для спецтехники</h2><p><a href="/parts/engines-complete/">Каталог двигателей Cummins в сборе</a> — подбор по полному индексу и шильдику, поставка и монтаж по согласованию.</p></section>
      <section aria-label="Способы оплаты"><h2>Способы оплаты</h2><p>Банковский перевод по счёту. Выставляем счёт после согласования заказа.</p><p><a href="/payment/">Условия оплаты</a> · <a href="/delivery-and-returns/">Доставка и возврат</a></p></section>
      <p><a href="https://wa.me/77714177925">Запросить подбор в WhatsApp</a> · <a href="tel:+77714177925">+7 (771) 417-79-25</a></p></main>`;
  }
  const article = articleForRoute(route);
  if (article) return renderArticle(article);
  if (route === 'delivery-and-returns') {
    return `<main><a href="/catalog/">Каталог запчастей</a><h1>${escapeHtml(deliveryPolicy.title)}</h1><p>${escapeHtml(deliveryPolicy.description)}</p>${deliveryPolicy.sections.map(section => `<section><h2>${escapeHtml(section.title)}</h2><p>${escapeHtml(section.text)}</p></section>`).join('')}<p><a href="tel:+77714177925">+7 771 417 79 25</a> · <a href="mailto:info@acahydraulic.kz">info@acahydraulic.kz</a></p></main>`;
  }
  const directoryHtml = route === 'services'
    ? '<section><h2>Услуги по типу техники и гидравлическому узлу</h2><ul>' + Object.entries(serviceShowcase).map(([slug, item]) =>
      '<li><a href="/services/' + escapeAttr(slug) + '/">' + escapeHtml(item.label) + '</a> — ' + escapeHtml(item.summary) + '</li>'
    ).join('') + '</ul></section>'
    : '';
  const local = localRepairContent['/' + route];
  const localHtml = local ? '<section><h2>' + escapeHtml(local.title) + '</h2>' +
    local.paragraphs.map(text => '<p>' + escapeHtml(text) + '</p>').join('') +
    '<nav aria-label="Услуги и примеры ремонта"><ul>' + local.links.map(link =>
      '<li><a href="' + escapeAttr(link.href) + '">' + escapeHtml(link.label) + '</a></li>'
    ).join('') + '</ul></nav></section>' : '';
  const content = serviceContent['/' + route];
  const service = route.startsWith('services/') ? serviceShowcase[route.split('/')[1]] : null;
  const diagnostic = route.startsWith('services/') ? serviceAssessment[route.split('/')[1]] : null;
  const serviceEvidence = service ? '<section><h2>Подход к диагностике</h2><p>' + escapeHtml(service.summary) + '</p><p>Для предварительной оценки укажите модель и серийный номер техники, приложите фото шильдика и видео неисправности.</p></section>' +
    (diagnostic ? '<section><h2>Что важно проверить по этой технике</h2><p>' + escapeHtml(diagnostic.intro) + '</p><ul>' + diagnostic.checks.map(check => '<li>' + escapeHtml(check) + '</li>').join('') + '</ul></section>' : '') +
    (service.cases.length ? '<section><h2>Реальные примеры работ по этой технике</h2><ul>' + service.cases.map(item =>
      '<li>' + escapeHtml(item.model + ': ' + item.work) +
      (item.href ? ' — <a href="' + escapeAttr(item.href) + '">Кейс</a>' : '') +
      (item.video ? ' — <a href="' + escapeAttr(item.video) + '">Видео в TikTok</a>' : '') + '</li>'
    ).join('') + '</ul></section>' : '') : '';
  const details = content ? content.sections.map(section =>
    '<section><h2>' + escapeHtml(section.title) + '</h2><p>' + escapeHtml(section.text) + '</p></section>'
  ).join('') + '<section><h2>Вопросы перед ремонтом</h2>' + content.faq.map(item =>
    '<details><summary>' + escapeHtml(item.question) + '</summary><p>' + escapeHtml(item.answer) + '</p></details>'
  ).join('') + '</section><nav aria-label="Связанные услуги и материалы"><ul>' + content.related.map(link =>
    '<li><a href="' + escapeAttr(link.href) + '">' + escapeHtml(link.label) + '</a></li>'
  ).join('') + '</ul></nav>' : '';
  const links = fallbackLinks(route)
    .map(([label, href]) => `<li><a href="${href}">${escapeHtml(label)}</a></li>`)
    .join('');
  const trail = route
    ? `<p><a href="/">ACA Hydraulic</a> / ${escapeHtml(meta.title)}</p>`
    : '';
  return `<main aria-label="${escapeAttr(meta.title)}">
  ${trail}
  <h1>${escapeHtml(meta.title.replace(/ \| ACA Hydraulic$/, ''))}</h1>
  <p>${escapeHtml(meta.description)}</p>
  <p>ACA Hydraulic выполняет диагностику и ремонт гидравлических систем спецтехники. Условия, сроки выезда и стоимость согласовываются после получения информации о технике и неисправности.</p>
  ${details}
  ${serviceEvidence}
  ${directoryHtml}
  ${localHtml}
  ${route === 'blog' ? articleList() : ''}
  <p>Адрес ACA Hydraulic: г. Астана, трасса Астана–Караганда, 81. Перед приездом позвоните для согласования.</p>
  <nav aria-label="Основные услуги"><ul>${links}</ul></nav>
  <p><a href="tel:+77714177925">Позвонить: +7 (771) 417-79-25</a> · <a href="https://wa.me/77714177925">Написать в WhatsApp</a></p>
</main>`;
}

function withRouteHead(html, route) {
  const routePath = route ? `/${route}` : '/';
  const canonical = routePath === '/' ? `${baseUrl}/` : `${baseUrl}${routePath}/`;
  const { title, description } = metaForRoute(route);
  const t = escapeAttr(formatSeoTitle(title));
  const d = escapeAttr(compactSeoDescription(description));
  const c = escapeAttr(canonical);

  let out = html;
  const renderedArticle = renderStaticPage(route);
  if (renderedArticle) {
    const pageCss = mainPageStyles(pageManifest, mainLocalePath(routePath).path, indexHtml)
      .map(href => `<link data-main-page-css rel="stylesheet" href="${escapeAttr(href)}">`).join('\n');
    out = out.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '')
      .replace(/<meta(?=[^>]*\b(?:name|property)=["'](?:description|keywords|robots|language|author|og:[^"']+|twitter:[^"']+)["'])[^>]*>/gi, '')
      .replace(/<link(?=[^>]*\brel=["']canonical["'])[^>]*>/gi, '')
      .replace('</head>', `${pageCss}\n${renderedArticle.head.replace('<script ', '<script data-static-page-schema ')}\n</head>`);
    return replaceRootContent(out, renderedArticle.body).replace('</body>', `${renderedArticle.seed || ''}\n</body>`);
  }
  if (route === '404' || route === 'cart' || route === 'checkout') {
    out = setTag(out, /<meta(?=[^>]*\bname=["']robots["'])[^>]*>/i, '<meta name="robots" content="noindex, follow">');
  }
  out = setTag(out, /<title[^>]*>.*?<\/title>/is, `<title>${t}</title>`);
  out = setTag(out, /<meta(?=[^>]*\bname=["']description["'])[^>]*>/i, `<meta name="description" content="${d}">`, `<meta name="description" content="${d}">`);
  out = out.replace(/<link(?=[^>]*\brel=["']canonical["'])[^>]*>\s*/gi, '');
  out = out.replace('</head>', `<link data-rh="true" rel="canonical" href="${c}">\n</head>`);
  out = setTag(out, /<meta(?=[^>]*\bproperty=["']og:url["'])[^>]*>/i, `<meta property="og:url" content="${c}">`);
  out = setTag(out, /<meta(?=[^>]*\bproperty=["']og:title["'])[^>]*>/i, `<meta property="og:title" content="${t}">`);
  out = setTag(out, /<meta(?=[^>]*\bproperty=["']og:description["'])[^>]*>/i, `<meta property="og:description" content="${d}">`);
  out = setTag(out, /<meta(?=[^>]*\b(?:name|property)=["']twitter:title["'])[^>]*>/i, `<meta name="twitter:title" content="${t}">`);
  out = setTag(out, /<meta(?=[^>]*\b(?:name|property)=["']twitter:description["'])[^>]*>/i, `<meta name="twitter:description" content="${d}">`);
  const article = articleForRoute(route);
  const staticBlogArticle = staticBlogArticles[route];
  const serviceImage = route === 'services'
    ? '/images/services/field-diagnostics-illustration.webp'
    : route.startsWith('services/') && serviceShowcase[route.split('/')[1]]
      ? `/images/services/${serviceShowcase[route.split('/')[1]].image}`
      : null;
  const articleImage = article?.image || staticBlogArticle?.image || serviceImage;
  if (articleImage) {
    const image = escapeAttr(new URL(articleImage, baseUrl).href);
    const imageType = articleImage.toLowerCase().split(/[?#]/u)[0].endsWith('.webp')
      ? 'image/webp'
      : articleImage.toLowerCase().split(/[?#]/u)[0].endsWith('.png')
        ? 'image/png'
        : 'image/jpeg';
    out = setTag(out, /<meta(?=[^>]*\bproperty=["']og:image["'])[^>]*>/i, `<meta property="og:image" content="${image}">`);
    out = setTag(out, /<meta(?=[^>]*\bproperty=["']og:image:type["'])[^>]*>/i, `<meta property="og:image:type" content="${imageType}">`);
    out = setTag(out, /<meta(?=[^>]*\b(?:name|property)=["']twitter:image["'])[^>]*>/i, `<meta name="twitter:image" content="${image}">`);
  }
  const pageSchema = JSON.stringify(article ? articleSchema(article) : staticBlogArticle ? staticBlogArticleSchema(staticBlogArticle, canonical) : {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${canonical}#webpage`,
    url: canonical,
    name: title,
    description,
    inLanguage: 'ru-KZ',
    isPartOf: { '@id': `${baseUrl}/#website` },
  });
  out = out.replace('</head>', `<script type="application/ld+json" data-static-page-schema${article || staticBlogArticle ? ' data-rh="true"' : ''}>${pageSchema}</script>\n</head>`);
  out = replaceRootContent(out, staticFallback(route, { title, description }, canonical));
  out = out.replace(/<(title|meta|link)\b([^>]*?)>/gi, (tag, name, attrs) => {
    const managed = name.toLowerCase() === 'title' || /(?:name|property)=["'](?:description|keywords|robots|language|author|og:[^"']+|twitter:[^"']+)["']/i.test(attrs) || /rel=["']canonical["']/i.test(attrs);
    return managed && !/\bdata-rh=/i.test(attrs) ? `<${name} data-rh="true"${attrs}>` : tag;
  });
  return out;
}

// Root index also gets the optimized static head.
fs.writeFileSync(indexPath, withRouteHead(indexHtml, ''));

for (const route of routes) {
  const dir = path.join(outDir, route);
  // Keep the standalone Parker selection pages copied by Vite.
  if (/^parker(?:\/|$)/.test(route) && fs.existsSync(path.join(dir, 'index.html'))) continue;
  fs.mkdirSync(dir, { recursive: true });
  let routeHtml = withRouteHead(indexHtml, route);
  const mainLocale=mainLocalePath('/'+route);
  if(mainPagePaths.includes(mainLocale.path))routeHtml=routeHtml.replace(/<html\b[^>]*>/,`<html lang="${mainLocaleTags[mainLocale.locale]}">`);
  if(mainLocale.locale==='zh')routeHtml=routeHtml.replace(/<link\b[^>]*href=["']https:\/\/fonts\.(?:googleapis|gstatic)\.com[^>]*>/gi,'').replace(/<noscript>\s*<\/noscript>/g,'');
  if (mainLocale.path === '/suppliers/') {
    routeHtml = routeHtml.replace(/<link\b[^>]*href=["']https:\/\/fonts\.(?:googleapis|gstatic)\.com[^>]*>/gi, '').replace(/<noscript>\s*<\/noscript>/g, '');
  }
  fs.writeFileSync(path.join(dir, 'index.html'), routeHtml);
}

// GitHub Pages SPA fallback for unknown routes.
fs.writeFileSync(path.join(outDir, '404.html'), withRouteHead(indexHtml, '404'));
console.log(`Created ${routes.size} route copies from sitemap with SEO head metadata.`);

// Direct supplier contacts have no account or form backend.
fs.writeFileSync(path.join(outDir, "sitemap-suppliers.xml"), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.values(supplierContact.locales).map(item => `<url><loc>${baseUrl}${item.path}</loc></url>`).join("")}</urlset>`);

const localizedMainPages=mainPagePaths.filter(page=>page!=='/suppliers/');
fs.writeFileSync(path.join(outDir,'sitemap-main-locales.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${localizedMainPages.flatMap(page=>mainLocales.map(locale=>`<url><loc>${baseUrl}${mainLocaleHref(page,locale)}</loc>${mainLocales.map(other=>`<xhtml:link rel="alternate" hreflang="${mainLocaleTags[other]}" href="${baseUrl}${mainLocaleHref(page,other)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${baseUrl}${page}"/></url>`)).join('')}</urlset>`);
const robotsPath=path.join(outDir,'robots.txt');
if(fs.existsSync(robotsPath)){
  const robots=fs.readFileSync(robotsPath,'utf8'),line=`Sitemap: ${baseUrl}/sitemap-main-locales.xml`;
  if(!robots.includes(line))fs.writeFileSync(robotsPath,robots.trimEnd()+'\n'+line+'\n');
}

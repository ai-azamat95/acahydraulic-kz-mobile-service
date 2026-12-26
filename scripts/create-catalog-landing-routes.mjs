import fs from 'node:fs';
import path from 'node:path';
import { catalogProductName, catalogProductIsPumpListing } from '../shared/catalog-product-seo.mjs';
import { groupCatalogModels } from '../shared/catalog-directory.mjs';
import { compactSeoDescription, formatSeoTitle } from '../shared/seo-meta.mjs';
import { renderNshPumpSelection } from '../shared/nsh-pump-selection.mjs';
import { brandCatalogPath } from '../shared/brand-catalog.mjs';
import { getBrandStaticData } from './lib/brand-static-data.mjs';

import {
  catalogBrandLandings,
  catalogCategoryLandings,
  extractBrandSlugs,
  extractModelLandings,
  landingSearchText,
} from './lib/catalog-landings.mjs';

const pumpVisual = JSON.parse(fs.readFileSync(path.resolve('shared/aca-landing-visuals.json'), 'utf8')).pumps;
const outDir = path.resolve('dist/public');
const indexPath = path.join(outDir, 'index.html');
const catalogDir = path.join(outDir, 'catalog-data');
const manifestPath = path.join(catalogDir, 'manifest.json');
const baseUrl = 'https://acahydraulic.kz';
const minimumModelProducts = 8;
const pumpBrandHighlights = JSON.parse(fs.readFileSync(path.resolve('shared/catalog-pump-brand-highlights.json'), 'utf8'));
const catalogContentRevisions = JSON.parse(fs.readFileSync(path.resolve('shared/catalog-content-revisions.json'), 'utf8'));
const hydrauvisionProducts = JSON.parse(fs.readFileSync(path.resolve('shared/catalog-hydrauvision-products.json'), 'utf8'));
const categoryCorrectionLedger = JSON.parse(fs.readFileSync(path.resolve('shared/catalog-category-corrections.json'), 'utf8'));

if (!fs.existsSync(indexPath) || !fs.existsSync(manifestPath)) {
  throw new Error('Build output or catalog data is missing. Run the catalog sync and build first.');
}

// The Russian brand/category documents must not inherit home-page alternates.
const indexHtml = fs.readFileSync(indexPath, 'utf8').replace(/<link\b(?=[^>]*\brel=["']alternate["'])(?=[^>]*\bhreflang=)[^>]*>\s*/gi, '');
const brandRuntime = JSON.parse(fs.readFileSync(path.resolve('dist/brand-runtime.json'), 'utf8'));
const mainModule = indexHtml.match(/<script\b[^>]*type="module"[^>]*src="[^"]+"[^>]*><\/script>/)?.[0];
if (!mainModule) throw new Error('Application module entry missing');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const products = Array.from({ length: manifest.chunkCount }, (_, index) => {
  const file = path.join(catalogDir, `search-index-${String(index + 1).padStart(3, '0')}.json`);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}).flat();
const brandData = getBrandStaticData();
const { renderStaticBrandPage } = await import(path.resolve('dist/seo-page-renderer.mjs'));
const lastmod = String(manifest.importedAt || new Date().toISOString()).slice(0, 10);
const pumpNavigationLastmod = Object.values(pumpBrandHighlights)
  .map((brand) => brand.modifiedDate)
  .filter(Boolean)
  .sort()
  .at(-1) || lastmod;
const hydrauvisionCategoryIds = new Set(
  hydrauvisionProducts.flatMap((product) => product.categories?.length
    ? product.categories
    : [product.category]),
);
const hydrauvisionBrandSlugs = new Set(
  hydrauvisionProducts.flatMap((product) => extractBrandSlugs(landingSearchText(product))),
);
const correctedCategoryIds = new Set(
  Object.values(categoryCorrectionLedger.corrections).flatMap((correction) => [
    correction.previousCategory,
    ...(correction.categories || [correction.category]),
  ]),
);

function landingLastmod(page) {
  const pumpBrandDate = page.type === 'brand'
    ? pumpBrandHighlights[page.slug]?.modifiedDate
    : undefined;
  const pumpCategoryDate = page.type === 'category' && page.slug === 'hydraulic-pumps'
    ? pumpNavigationLastmod
    : undefined;
  const hydrauvisionDate = (
    (page.type === 'category' && hydrauvisionCategoryIds.has(page.slug))
    || (page.type === 'brand' && hydrauvisionBrandSlugs.has(page.slug))
  ) ? catalogContentRevisions.hydrauvisionProducts.modifiedDate : undefined;
  const correctionDate = page.type === 'category' && correctedCategoryIds.has(page.slug)
    ? catalogContentRevisions.categoryCorrections.modifiedDate
    : undefined;
  const commercialDate = page.type === 'category' && catalogContentRevisions.pumpCommercialSeo.categories.includes(page.slug)
    ? catalogContentRevisions.pumpCommercialSeo.modifiedDate
    : undefined;
  const brandSearch = catalogContentRevisions.brandSearchSeo;
  const brandSearchDate = (
    (page.type === 'brand' && brandSearch.brands.includes(page.slug))
    || (page.type === 'category' && brandSearch.categories.includes(page.slug))
  ) ? brandSearch.modifiedDate : undefined;
  return [
    lastmod,
    catalogContentRevisions.sitewideSeo.modifiedDate,
    pumpBrandDate,
    pumpCategoryDate,
    hydrauvisionDate,
    correctionDate,
    commercialDate,
    brandSearchDate,
    page.type === 'brand' ? catalogBrandLandings.find(brand => brand.slug === page.slug)?.modifiedDate : undefined,
    page.type === 'category' && catalogContentRevisions.engineTaxonomy.categories.includes(page.slug) ? catalogContentRevisions.engineTaxonomy.modifiedDate : undefined,
    page.type === 'category' && page.slug === 'engine-fuel' ? catalogContentRevisions.turbochargerSeo.modifiedDate : undefined,
    page.type === 'brand' ? catalogContentRevisions.brandCatalogTemplate.modifiedDate : undefined,
  ].filter(Boolean).sort().at(-1);
}
const categorySeoContent = JSON.parse(fs.readFileSync(path.resolve('shared/catalog-seo-content.json'), 'utf8'));
const categorySelectionGuides = JSON.parse(fs.readFileSync(path.resolve('shared/catalog-selection-guides.json'), 'utf8'));
const brandSelectionGuides = JSON.parse(fs.readFileSync(path.resolve('shared/catalog-brand-selection-guides.json'), 'utf8'));
const legacyRedirects = JSON.parse(fs.readFileSync(path.resolve('shared/legacy-redirects.json'), 'utf8'));
const catalogRedirects = Object.fromEntries(Object.entries(legacyRedirects).filter(([from]) => from.startsWith('/catalog/')));
const publishedProductPaths = new Set(products.map((product) => `/catalog/${product.handle}/`));

function escapeAttr(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function setTag(html, regex, replacement) {
  if (regex.test(html)) return html.replace(regex, replacement);
  return html.replace('</head>', `${replacement}\n</head>`);
}

function setRootFallback(html, fallback) {
  const replacement = `<div id="root">${fallback}</div>`;
  if (html.includes('<div id="root"></div>')) return html.replace('<div id="root"></div>', replacement);
  const populatedRoot = /<div id="root">[\s\S]*?<\/div>(?=\s*<!-- Contact-intent tracker\.)/;
  if (populatedRoot.test(html)) return html.replace(populatedRoot, replacement);
  throw new Error('Unable to locate the application root for static catalogue landing content.');
}

function relatedLinks(current, type, matches) {
  const categories = catalogCategoryLandings
    .filter((item) => type !== 'category' || item.id !== current)
    .map((item) => ({ ...item, relatedCount: matches.filter((product) => (product.categories || [product.category]).includes(item.id)).length }))
    .filter((item) => item.relatedCount > 0)
    .sort((a, b) => b.relatedCount - a.relatedCount)
    .slice(0, 8);
  const brands = brandPages
    .filter((item) => type !== 'brand' || item.slug !== current)
    .map((item) => ({ ...item, relatedCount: matches.filter((product) => productBrandSlugs.get(product.id).includes(item.slug)).length }))
    .filter((item) => item.relatedCount > 0)
    .sort((a, b) => b.relatedCount - a.relatedCount || b.count - a.count)
    .slice(0, 8);
  const models = modelPages
    .filter((item) => type !== 'model' || item.slug !== current)
    .map((item) => ({ ...item, relatedCount: matches.filter((product) => productModels.get(product.id).some((model) => model.slug === item.slug)).length }))
    .filter((item) => item.relatedCount > 0)
    .sort((a, b) => b.relatedCount - a.relatedCount || b.count - a.count)
    .slice(0, 10);
  return `<section><h2>Другие разделы каталога</h2><p>${categories.map((item) => `<a href="/catalog/category/${item.id}/">${escapeHtml(item.title)}</a>`).join(' · ')}</p>
  <h2>Бренды и модели</h2><p>${brands.map((item) => `<a href="${brandCatalogPath(item)}">${escapeHtml(item.name)}</a>`).join(' · ')}</p><p>${models.map((item) => `<a href="/catalog/model/${item.slug}/">${escapeHtml(`${item.brand} ${item.label}`)}</a>`).join(' · ')}</p></section>`;
}

function pumpBrandNavigation(source) {
  return `<section data-pump-brand-navigation="${escapeAttr(source)}"><p>Каталог по производителю насоса</p><h2>Bosch Rexroth и Danfoss / Sauer-Danfoss</h2><p>Откройте существующий каталог бренда и выберите насос по точному номеру. Исполнение подтверждаем по шильдику до заказа.</p><nav aria-label="Каталоги насосов Bosch Rexroth и Danfoss"><ul>${Object.values(pumpBrandHighlights).map(brand => `<li><a href="${escapeAttr(brand.pumpHref)}"><strong>${escapeHtml(brand.navigationTitle)}</strong></a> — ${escapeHtml(brand.navigationText)}</li>`).join('')}</ul></nav></section>`;
}

function brandPumpShowcase(slug) {
  const brand = pumpBrandHighlights[slug];
  if (!brand) return '';
  const whatsappMessage = [
    `Здравствуйте. Нужен подбор насоса ${brand.displayName} по шильдику.`,
    'Модель техники: ____',
    'Фото шильдика и подключений пришлю в чат.',
    `Раздел: ${baseUrl}${brand.pumpHref}`,
  ].join('\n');
  return `<section data-brand-pump-showcase="${escapeAttr(slug)}"><p>Отдельные карточки насосов</p><h2>${escapeHtml(brand.featuredHeading)}</h2><p>${escapeHtml(brand.featuredIntro)}</p><p><a data-aca-contact-event="catalog_whatsapp_click" data-aca-contact-source="static_brand_pump_showcase" href="https://wa.me/77714177925?text=${encodeURIComponent(whatsappMessage)}">Отправить шильдик для подбора</a></p><div>${brand.featuredPumps.map(pump => `<article data-featured-pump-id="${escapeAttr(pump.id)}"><a href="${escapeAttr(pump.href)}"><img src="${escapeAttr(pump.imageUrl)}" alt="${escapeAttr(pump.title)}" width="640" height="480" loading="lazy"><strong>${escapeHtml(pump.title)}</strong><span>Артикул ${escapeHtml(pump.sku)}</span></a></article>`).join('')}</div><aside data-brand-related-catalog><h3>Другие типы продукции — отдельно от насосов</h3><p>Гидромоторы и комплектующие открываются отдельными фильтрами и не входят в подборку насосов выше.</p><nav aria-label="Гидромоторы и комплектующие ${escapeAttr(brand.displayName)}"><ul>${brand.relatedCatalog.map(item => `<li><a href="${escapeAttr(item.href)}">${escapeHtml(item.label)}</a></li>`).join('')}</ul></nav></aside></section>`;
}

function landingPage({ type, slug, title, description, intro, matches }) {
  const pathName = `/catalog/${type}/${slug}/`;
  const canonical = `${baseUrl}${pathName}`;
  const metaTitle = formatSeoTitle(title);
  const metaDescription = compactSeoDescription(description);
  const category = type === 'category' ? catalogCategoryLandings.find(item => item.id === slug) : null;
  const parent = catalogCategoryLandings.find(item => item.id === category?.parentId);
  const children = category ? catalogCategoryLandings.filter(item => item.parentId === (parent?.id || category.id)) : [];
  const hierarchy = children.length ? `<nav data-engine-hierarchy aria-label="Подразделы двигателя">${parent ? `<a href="/catalog/category/${parent.id}/">${escapeHtml(parent.title)}</a> · ` : ''}${children.map(child => `<a href="/catalog/category/${child.id}/">${escapeHtml(child.title)}</a>`).join(' · ')}</nav>` : '';
  const breadcrumbs = [ { name: 'Каталог запчастей', item: `${baseUrl}/catalog/` }, ...(parent ? [{name:parent.title,item:`${baseUrl}/catalog/category/${parent.id}/`}] : []), {name:title,item:canonical} ];
  const breadcrumbSchema = JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:breadcrumbs.map((item,index)=>({'@type':'ListItem',position:index+1,...item}))});
  const pumpLanding = (type === 'category' && slug === 'hydraulic-pumps') || (type === 'brand' && Boolean(pumpBrandHighlights[slug]));
  const itemList = pumpLanding ? matches.filter(catalogProductIsPumpListing) : matches;
  const otherItems = type === 'brand' && pumpLanding ? matches.filter(product => !catalogProductIsPumpListing(product)) : [];
  const productList = items => items.map(product => `<li><a href="/catalog/${product.handle}/">${escapeHtml(catalogProductName(product))}</a>${product.fitment ? ` — ${escapeHtml(product.fitment)}` : ''}</li>`).join('');
  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    url: canonical,
    inLanguage: 'ru-KZ',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: matches.length,
      itemListElement: itemList.slice(0, 50).map((product, index) => ({
        '@type': 'ListItem', position: index + 1, name: catalogProductName(product), url: `${baseUrl}/catalog/${product.handle}/`,
      })),
    },
  });
  const seo = type === 'category' ? categorySeoContent[slug] : null;
  const guide = type === 'category' ? categorySelectionGuides[slug] : type === 'brand' ? brandSelectionGuides[slug] : null;
  const brandNavigation = type === 'category' && slug === 'hydraulic-pumps' ? pumpBrandNavigation('hydraulic-pumps') : '';
  const featuredBrandPumps = type === 'brand' ? brandPumpShowcase(slug) : '';
  const decisionGuide = guide ? `<section data-catalog-selection-guide><h2>${escapeHtml(guide.heading)}</h2><details><summary>Проверка перед заказом и полезные ссылки</summary><p>${escapeHtml(guide.text)}</p>${(guide.sections || []).map(section => `<div><h3>${escapeHtml(section.title)}</h3><p>${escapeHtml(section.text)}</p></div>`).join('')}<nav aria-label="Подбор, диагностика и связанные запчасти"><ul>${guide.links.map(link => `<li><a href="${escapeAttr(link.href)}">${escapeHtml(link.label)}</a></li>`).join('')}</ul></nav></details></section>` : '';
  const selectionGuide = seo ? `<section data-category-selection><h2>Как подобрать запчасть без ошибки</h2><p>${escapeHtml(seo.selection)}</p><p>Также ищут: ${seo.queries.map(escapeHtml).join(' · ')}.</p>
  ${slug === 'hydraulic-pumps' ? '<nav aria-label="Подтверждённые кейсы поставки насосов"><a href="/cases/cat-432e-postavka-gidronasosa-267-2755/">CAT 432E: продажа насоса 267-2755</a> · <a href="/cases/xcmg-xz200-ustanovka-gidronasosa-803001730/">XCMG XZ200: поставка и установка насоса 803001730</a></nav>' : ''}
  <h2>Частые вопросы по подбору</h2>
  <details><summary>Какие данные нужны для подбора?</summary><p>${escapeHtml(seo.selection)}</p></details>
  <details><summary>Как подтверждается совместимость?</summary><p>Сопоставляем OEM-номер, модель и серийный номер техники, исполнение и фотографии узла. Совпадение только по внешнему виду не считается подтверждением.</p></details>
  <details><summary>Когда будут известны цена и срок?</summary><p>После проверки номера и комплектации уточняем доступный вариант поставки, актуальную цену и срок. До сверки эти данные не фиксируем.</p></details></section>` : '';
  const fallback = `<main aria-label="${escapeAttr(title)}">
  <nav aria-label="Хлебные крошки"><a href="/">ACA Hydraulic</a> / <a href="/catalog/">Каталог запчастей</a> / ${parent ? `<a href="/catalog/category/${parent.id}/">${escapeHtml(parent.title)}</a> / ` : ''}${escapeHtml(title)}</nav>
  ${hierarchy}
  ${type === 'brand' && (slug === 'danfoss' || slug === 'rexroth') ? `<div class="aca-landing-visual aca-landing-visual--pumps" data-aca-landing-visual="pumps">
    <img class="aca-landing-visual__photo" src="${escapeAttr(pumpVisual.photo)}" alt="" fetchpriority="high" decoding="async">
    <div class="aca-landing-visual__copy"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(intro || description)}</p><p><a href="#landing-products">К каталогу насосов</a></p></div>
    <small class="aca-landing-visual__credit">На фото: ${escapeHtml(pumpVisual.credit)}</small>
    <a class="aca-landing-visual__case" href="${escapeAttr(pumpVisual.caseHref)}" aria-label="Открыть кейс: ${escapeAttr(pumpVisual.caseTitle)}"><span class="aca-landing-visual__media"><img src="${escapeAttr(pumpVisual.poster)}" alt="" decoding="async"><span class="aca-landing-visual__play" aria-hidden="true">▶</span></span><span class="aca-landing-visual__caption"><small>Кейс ACA</small><strong>${escapeHtml(pumpVisual.caseTitle)}</strong><span>${escapeHtml(pumpVisual.caseDetail)}</span></span></a>
  </div>` : `<h1>${escapeHtml(title)}</h1><p>${escapeHtml(intro || description)}</p>`}
  ${type === 'category' && slug === 'gear-pumps' ? renderNshPumpSelection() : ''}
  <p>Найдено позиций: ${matches.length}. Цена, наличие и срок подтверждаются после проверки OEM-номера, модели, серийного номера и исполнения детали.</p>
  ${selectionGuide}
  ${brandNavigation}
  ${featuredBrandPumps}
  ${decisionGuide}
  ${type === 'brand' && (slug === 'danfoss' || slug === 'rexroth') ? '<span id="landing-products" aria-hidden="true"></span>' : ''}
  <section data-catalog-product-list><h2>${pumpLanding ? 'Гидронасосы' : 'Товары раздела'}</h2><ul>${productList(itemList)}</ul></section>
  ${otherItems.length ? `<section data-brand-other-products><h2>Другие товары бренда</h2><ul>${productList(otherItems)}</ul></section>` : ''}
  ${relatedLinks(slug, type, matches)}
  <p><a href="https://wa.me/77714177925">Запросить подбор в WhatsApp</a></p>
</main>`;

  let html = indexHtml.replace(/<script\b[^>]*\bdata-static-page-schema[^>]*>[\s\S]*?<\/script>/gi, '');
  html = setTag(html, /<title[^>]*>.*?<\/title>/is, `<title>${escapeHtml(metaTitle)}</title>`);
  html = setTag(html, /<meta(?=[^>]*\bname=["']description["'])[^>]*>/i, `<meta name="description" content="${escapeAttr(metaDescription)}">`);
  html = html.replace(/<link(?=[^>]*\brel=["']canonical["'])[^>]*>\s*/gi, '');
  html = html.replace('</head>', `<link data-rh="true" rel="canonical" href="${canonical}">\n</head>`);
  html = setTag(html, /<meta(?=[^>]*\bproperty=["']og:url["'])[^>]*>/i, `<meta property="og:url" content="${canonical}">`);
  html = setTag(html, /<meta(?=[^>]*\bproperty=["']og:title["'])[^>]*>/i, `<meta property="og:title" content="${escapeAttr(metaTitle)}">`);
  html = setTag(html, /<meta(?=[^>]*\bproperty=["']og:description["'])[^>]*>/i, `<meta property="og:description" content="${escapeAttr(metaDescription)}">`);
  html = setTag(html, /<meta(?=[^>]*\b(?:name|property)=["']twitter:title["'])[^>]*>/i, `<meta name="twitter:title" content="${escapeAttr(metaTitle)}">`);
  html = setTag(html, /<meta(?=[^>]*\b(?:name|property)=["']twitter:description["'])[^>]*>/i, `<meta name="twitter:description" content="${escapeAttr(metaDescription)}">`);
  html = setTag(html, /<meta(?=[^>]*\b(?:name|property)=["']twitter:url["'])[^>]*>/i, `<meta name="twitter:url" content="${escapeAttr(canonical)}">`);
  html = html.replace('</head>', `<script type="application/ld+json" data-static-collection-schema data-rh="true">${schema}</script><script type="application/ld+json" data-static-collection-schema data-rh="true">${breadcrumbSchema}</script>\n</head>`);
  html = setRootFallback(html, fallback);
  html = html.replace(/<(title|meta|link)\b([^>]*?)>/gi, (tag, name, attrs) => {
    const managed = name.toLowerCase() === 'title' || /(?:name|property)=["'](?:description|robots|og:[^"']+|twitter:[^"']+)["']/i.test(attrs) || /rel=["']canonical["']/i.test(attrs);
    return managed && !/\bdata-rh=/i.test(attrs) ? `<${name} data-rh="true"${attrs}>` : tag;
  });
  return { html, pathName, count: matches.length, type, slug };
}

const productBrandSlugs = new Map(products.map((product) => [product.id, extractBrandSlugs(landingSearchText(product))]));
const productModels = new Map(products.map((product) => [product.id, extractModelLandings(landingSearchText(product))]));
const brandPages = catalogBrandLandings
  .map((brand) => ({ ...brand, count: brandData.byBrand[brand.slug]?.length || 0 }))
  .filter((brand) => brand.count > 0);
const modelCounts = new Map();
for (const product of products) {
  for (const model of productModels.get(product.id)) {
    const current = modelCounts.get(model.slug) || { ...model, count: 0 };
    current.count += 1;
    modelCounts.set(model.slug, current);
  }
}
const modelPages = [...modelCounts.values()].filter((model) => model.count >= minimumModelProducts).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

// All published model pages must be reachable from the catalogue, not only a top-N list.
// Use the generated set so sparse or unknown models never become broken navigation links.
const catalogHomePath = path.join(outDir, 'catalog/index.html');
const directory = `<section data-catalog-directory><h2 id="catalog-directory-title">Запчасти по брендам и моделям</h2>
<p>Выберите модель, чтобы перейти к связанным позициям. Упоминание модели в каталоге не заменяет проверку OEM-номера, шильдика и исполнения перед заказом.</p>
<nav aria-label="Бренды запчастей">${brandPages.map(brand => `<a href="${brandCatalogPath(brand)}">${escapeHtml(brand.name)} · ${brand.count}</a>`).join(' · ')}</nav>
${groupCatalogModels(modelPages).map(group => `<details data-model-brand="${escapeAttr(group.brand)}"><summary>${escapeHtml(group.brand)} · модели: ${group.models.length}</summary><nav aria-label="Модели ${escapeAttr(group.brand)}"><ul>${group.models.map(model => `<li><a href="/catalog/model/${model.slug}/">${escapeHtml(`${model.brand} ${model.label}`)} · ${model.count}</a></li>`).join('')}</ul></nav></details>`).join('')}
</section>`;
const catalogHomeHtml = fs.readFileSync(catalogHomePath, 'utf8').replace(/<section data-catalog-directory>[\s\S]*?<\/section>/g, '');
if (!catalogHomeHtml.includes('</main>')) throw new Error('Catalog home static content is missing. Run create-spa-route-copies first.');
// Main-page SSR already contains the same directory and small verified seed.
// Keep its translated React structure instead of appending a second RU block.
if(!catalogHomeHtml.includes('id="aca-main-catalog-seed"'))fs.writeFileSync(catalogHomePath, catalogHomeHtml.replace('</main>', `${directory}</main>`));

const pages = [];
for (const category of catalogCategoryLandings) {
  const matches = products.filter((product) => (product.categories || [product.category]).includes(category.id));
  pages.push({ type: 'category', slug: category.id, title: category.title, description: category.description, intro: category.intro, matches });
}
for (const brand of brandPages) {
  pages.push({
    type: 'brand', slug: brand.slug, title: brand.title || `Запчасти ${brand.name} для спецтехники`,
    description: brand.description || `Каталог запчастей ${brand.name} для спецтехники. Подбор по OEM-номеру, модели и серийному номеру с проверкой совместимости до оплаты.`,
    intro: brand.intro || `Подбираем запчасти ${brand.name} по каталожному номеру, модели и серийному номеру техники. Сверяем исполнение и комплектацию до подтверждения заказа.`,
    matches: brandData.byBrand[brand.slug],
  });
}
for (const model of modelPages) {
  pages.push({
    type: 'model', slug: model.slug,
    title: model.brand === 'JCB' ? `Каталог ${model.brand} ${model.label}: запчасти и техника` : `Запчасти для ${model.engine ? 'двигателя' : 'спецтехники'} ${model.brand} ${model.label}`,
    description: model.brand === 'JCB' ? `Техника и запчасти ${model.brand} ${model.label} в Казахстане. Подбор исполнения машины под задачу и деталей по OEM-номеру. Цена и срок по запросу.` : `Запчасти для ${model.brand} ${model.label}: поиск по OEM-номеру и узлу, проверка исполнения и совместимости, поставка по Казахстану.`,
    intro: `В каталоге собраны позиции, где прямо указана применяемость к ${model.brand} ${model.label}. Окончательную совместимость подтверждаем по OEM и серийному номеру.`,
    matches: products.filter((product) => productModels.get(product.id).some((item) => item.slug === model.slug)),
  });
}

function renderBrandLanding(page, canonical) {
  const result = renderStaticBrandPage(page.slug, canonical);
  const html = indexHtml
    .replace(mainModule, `<script type="module" src="${brandRuntime.bootstrap}"></script>`)
    .replace(/<script(?=[^>]*(?:data-static-page-schema|data-rh))[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi, '')
    .replace(/<title[^>]*>[\s\S]*?<\/title>\s*/gi, '')
    .replace(/<meta(?=[^>]*(?:name|property)=["'](?:description|robots|og:[^"']+|twitter:[^"']+)["'])[^>]*>\s*/gi, '')
    .replace(/<link(?=[^>]*\brel=["']canonical["'])[^>]*>\s*/gi, '')
    .replace('</head>', `${result.head}\n<style data-brand-runtime-css>${brandRuntime.css}</style>\n</head>`)
    .replace(/<div id="root">[\s\S]*?<\/div>\s*(?=<!-- Contact-intent tracker\.)/, `<div id="root">${result.body}</div>\n\n    `)
    .replace('</body>', `${result.seed}\n</body>`);
  if (!html.includes(`data-brand-catalog="${page.slug}"`)) throw new Error(`Brand SSR root replacement failed: ${page.slug}`);
  return { html, pathName: canonical, count: page.matches.length, type: page.type, slug: page.slug };
}
const written = [];
for (const page of pages) {
  const brand = page.type === 'brand' ? brandPages.find(item => item.slug === page.slug) : undefined;
  const rendered = brand ? renderBrandLanding(page, brandCatalogPath(brand)) : landingPage(page);
  const pageDir = path.join(outDir, rendered.pathName.replace(/^\/+/, ''));
  fs.mkdirSync(pageDir, { recursive: true });
  fs.writeFileSync(path.join(pageDir, 'index.html'), rendered.html);
  written.push(rendered);
}
// Existing editorial entry URLs keep their canonical and their own sitemap.
// Reuse the same layout, retaining their authored introduction and guide links.
for (const brand of brandPages) for (const view of brand.overviews || []) {
  const rendered = renderBrandLanding({ type: 'brand', slug: brand.slug, matches: brandData.byBrand[brand.slug] }, view.canonicalPath);
  const pageDir = path.join(outDir, view.canonicalPath.replace(/^\/+/, ''));
  fs.mkdirSync(pageDir, { recursive: true });
  fs.writeFileSync(path.join(pageDir, 'index.html'), rendered.html);
}

for (const [from, to] of Object.entries(catalogRedirects)) {
  const destination = path.join(outDir, to.replace(/^\/+/, ''), 'index.html');
  if (!fs.existsSync(destination) && !publishedProductPaths.has(to)) {
    throw new Error(`Catalog redirect destination missing: ${to}`);
  }
  const pageDir = path.join(outDir, from.replace(/^\/+/, ''));
  fs.mkdirSync(pageDir, { recursive: true });
  fs.writeFileSync(
    path.join(pageDir, 'index.html'),
    `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Раздел каталога переехал | ACA Hydraulic</title><meta http-equiv="refresh" content="0;url=${escapeAttr(to)}"><link rel="canonical" href="${baseUrl}${escapeAttr(to)}"></head><body><p>Раздел каталога переехал: <a href="${escapeAttr(to)}">перейти на актуальную страницу</a>.</p></body></html>`,
  );
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${written.map((page) => `  <url><loc>${baseUrl}${page.pathName}</loc><lastmod>${landingLastmod(page)}</lastmod><changefreq>weekly</changefreq><priority>${page.pathName.includes('/category/') ? '0.8' : '0.7'}</priority></url>`).join('\n')}
</urlset>\n`;
fs.writeFileSync(path.join(outDir, 'sitemap-catalog-landings.xml'), sitemap);
fs.writeFileSync(path.join(catalogDir, 'landing-pages.json'), JSON.stringify({
  generatedAt: manifest.importedAt,
  categories: catalogCategoryLandings.map((category) => ({ id: category.id, count: pages.find((page) => page.type === 'category' && page.slug === category.id).matches.length })),
  brands: brandPages,
  models: modelPages,
}));
console.log(`Created ${written.length} catalogue landing pages (${catalogCategoryLandings.length} categories, ${brandPages.length} brands, ${modelPages.length} models) and ${Object.keys(catalogRedirects).length} catalog redirects`);

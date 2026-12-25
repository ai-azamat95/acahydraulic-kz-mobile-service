import fs from 'node:fs';
import catSale from '../shared/cat-432e-sale.json' with { type: 'json' };
import xcmgSale from '../shared/xcmg-xz200-pump-sale.json' with { type: 'json' };
import huscoCase from '../shared/husco-hidromek-102b-case.json' with { type: 'json' };
import phase2ProductCopy from '../shared/catalog-product-phase2-copy.json' with { type: 'json' };
import phase3ProductCopy from '../shared/catalog-product-phase3-copy.json' with { type: 'json' };
import priorityProductCopy from '../shared/catalog-product-priority-copy.json' with { type: 'json' };
import turbochargerProductCopy from '../shared/catalog-turbocharger-copy.json' with { type: 'json' };
import pumpBrandHighlights from '../shared/catalog-pump-brand-highlights.json' with { type: 'json' };
import catalogContentRevisions from '../shared/catalog-content-revisions.json' with { type: 'json' };
import hydrauvisionProducts from '../shared/catalog-hydrauvision-products.json' with { type: 'json' };
import categoryCorrectionLedger from '../shared/catalog-category-corrections.json' with { type: 'json' };
import path from 'node:path';
import { catalogProductBrandLanding, catalogProductSeo, catalogProductCategories, catalogProductImageIsPlaceholder, catalogProductIsHydraulicPump, catalogProductSelection } from '../shared/catalog-product-seo.mjs';

const outDir = path.resolve('dist/public');
const indexPath = path.join(outDir, 'index.html');
const catalogDir = path.join(outDir, 'catalog-data');
const manifestPath = path.join(catalogDir, 'manifest.json');
const baseUrl = 'https://acahydraulic.kz';

if (!fs.existsSync(indexPath) || !fs.existsSync(manifestPath)) {
  throw new Error('Build output or catalog data is missing. Run the catalog sync and build first.');
}

// Template language links belong to the main page, not to an untranslated SKU.
const indexHtml = fs.readFileSync(indexPath, 'utf8').replace(/<link\b(?=[^>]*\brel=["']alternate["'])(?=[^>]*\bhreflang=)[^>]*>\s*/gi, '');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const products = Array.from({ length: manifest.chunkCount }, (_, index) => {
  const file = path.join(catalogDir, `search-index-${String(index + 1).padStart(3, '0')}.json`);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}).flat();
const lastmod = String(manifest.importedAt || new Date().toISOString()).slice(0, 10);
const pumpNavigationLastmod = Object.values(pumpBrandHighlights)
  .map((brand) => brand.modifiedDate)
  .filter(Boolean)
  .sort()
  .at(-1) || lastmod;
const productRevisionLastmods = new Map([
  ...hydrauvisionProducts.map((product) => [
    String(product.id),
    catalogContentRevisions.hydrauvisionProducts.modifiedDate,
  ]),
  ...Object.keys(categoryCorrectionLedger.corrections).map((id) => [
    String(id),
    catalogContentRevisions.categoryCorrections.modifiedDate,
  ]),
]);

function productLastmod(product) {
  return [
    lastmod,
    catalogContentRevisions.sitewideSeo.modifiedDate,
    product.ownerInventory?.confirmedOn,
    product.catalogModifiedOn,
    phase2ProductCopy[product.handle]?.modifiedDate,
    phase3ProductCopy[product.handle]?.modifiedDate,
    priorityProductCopy[product.handle]?.modifiedDate,
    turbochargerProductCopy[product.handle] ? catalogContentRevisions.turbochargerSeo.modifiedDate : undefined,
    productRevisionLastmods.get(String(product.id)),
    (product.categories || [product.category]).includes('engine-fuel') ? catalogContentRevisions.engineTaxonomy.modifiedDate : undefined,
    catalogProductIsHydraulicPump(product) ? pumpNavigationLastmod : undefined,
  ].filter(Boolean).sort().at(-1);
}

function escapeAttr(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

function imageMimeType(imageUrl) {
  const pathname = new URL(imageUrl, baseUrl).pathname.toLowerCase();
  if (pathname.endsWith('.webp')) return 'image/webp';
  if (pathname.endsWith('.png')) return 'image/png';
  if (pathname.endsWith('.avif')) return 'image/avif';
  if (pathname.endsWith('.gif')) return 'image/gif';
  return 'image/jpeg';
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatPrice(value) {
  return Number.isFinite(value) ? `${new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(Number(value))} ₸` : 'по запросу';
}

function schemaAvailability(value) {
  if (value === 'preorder') return 'https://schema.org/PreOrder';
  if (value === 'backorder') return 'https://schema.org/BackOrder';
  if (value === 'out_of_stock') return 'https://schema.org/OutOfStock';
  return 'https://schema.org/InStock';
}

function setTag(html, regex, replacement) {
  if (regex.test(html)) return html.replace(regex, replacement);
  return html.replace('</head>', `${replacement}\n</head>`);
}

function setRootFallback(html, fallback) {
  const replacement = `<div id="root">${fallback}</div>`;
  if (html.includes('<div id="root"></div>')) {
    return html.replace('<div id="root"></div>', replacement);
  }

  const populatedRoot = /<div id="root">[\s\S]*?<\/div>(?=\s*<!-- Contact-intent tracker\.)/;
  if (populatedRoot.test(html)) return html.replace(populatedRoot, replacement);
  throw new Error('Unable to locate the application root for static product content.');
}

const merchantPumps = JSON.parse(fs.readFileSync(new URL('../shared/merchant-pumps.json', import.meta.url), 'utf8'));
const catalogCanonicalAliases = JSON.parse(fs.readFileSync(new URL('../shared/catalog-canonical-aliases.json', import.meta.url), 'utf8'));

function productPage(product) {
  const merchantOffer = merchantPumps.products.find(offer => offer.handle === product.handle);
  const fixedOffer = Boolean(product.approvedSale || product.ownerSale || product.ownerProduct);
  const merchantShippingPriceKzt = merchantOffer && Object.hasOwn(merchantOffer, 'shippingPriceKzt')
    ? merchantOffer.shippingPriceKzt
    : merchantPumps.shippingPriceKzt;
  const merchantTerms = merchantOffer?.terms?.ru || merchantPumps.terms.ru;
  const merchantDeliveryTime = merchantOffer
    && [merchantOffer.handlingMinDays, merchantOffer.handlingMaxDays, merchantOffer.transitMinDays, merchantOffer.transitMaxDays].every(Number.isFinite)
    ? {
        '@type': 'ShippingDeliveryTime',
        handlingTime: { '@type': 'QuantitativeValue', minValue: merchantOffer.handlingMinDays, maxValue: merchantOffer.handlingMaxDays, unitCode: 'DAY' },
        transitTime: { '@type': 'QuantitativeValue', minValue: merchantOffer.transitMinDays, maxValue: merchantOffer.transitMaxDays, unitCode: 'DAY' },
      }
    : merchantOffer && !Object.hasOwn(merchantOffer, 'handlingMinDays')
      ? {
          '@type': 'ShippingDeliveryTime',
          handlingTime: { '@type': 'QuantitativeValue', minValue: merchantPumps.handlingMinDays, maxValue: merchantPumps.handlingMaxDays, unitCode: 'DAY' },
          transitTime: { '@type': 'QuantitativeValue', minValue: merchantPumps.transitMinDays, maxValue: merchantPumps.transitMaxDays, unitCode: 'DAY' },
        }
      : undefined;
  const selfUrl = `${baseUrl}/catalog/${product.handle}/`;
  const canonicalHandle = catalogCanonicalAliases[product.handle] || product.handle;
  const canonical = `${baseUrl}/catalog/${canonicalHandle}/`;
  const isCanonicalProduct = canonicalHandle === product.handle;
  const productSeo = catalogProductSeo(product);
  const productCategories = catalogProductCategories(product);
  const primaryCategory = productCategories.find(category => category.parentId === 'engine-fuel') || productCategories.find(category => category.id === product.category);
  const parentCategory = productCategories.find(category => category.id === primaryCategory?.parentId);
  const breadcrumbCategories = [...(parentCategory ? [parentCategory] : []), ...(primaryCategory ? [primaryCategory] : [])];
  const isHydraulicPump = catalogProductIsHydraulicPump(product);
  const productBrandLanding = catalogProductBrandLanding(product);
  const inStock = product.ownerInventory?.availability === 'in_stock';
  const title = `${productSeo.title} | ACA Hydraulic`;
  const fitment = product.fitment || 'совместимость уточняется по OEM, модели и шильдику техники';
  const equipmentInquiry = product.category === 'construction-machinery' || product.category === 'attachments';
  const fitmentLabel = equipmentInquiry ? 'Модель и условия подбора' : (inStock || product.approvedSale || product.ownerSale || product.ownerProduct || product.ownerCase || product.catalogSupplement) ? 'Применяемость этого исполнения' : 'Применяемость';
  const isHuscoOwnerCase = product.ownerCase?.casePath === huscoCase.casePath;
  const seriesNote = isHuscoOwnerCase
    ? 'У распределителей одной серии могут отличаться секции, порты, клапаны, электромагниты и разъёмы. Совпадение только C16E303 не подтверждает взаимозаменяемость.'
    : (product.approvedSale || product.ownerSale || product.ownerProduct)
      ? 'Насосы этой серии применяются на технике разных марок. Здесь указано одно из исполнений. Подберём вариант по шильдику, валу, фланцу, портам и регулятору. Одного совпадения модели насоса недостаточно.'
      : '';
  const price = Number.isFinite(product.minPriceKzt) ? `Цена ${fixedOffer ? "" : "от "}${formatPrice(product.minPriceKzt)}` : 'Цена по запросу';
  const isXcmgOwnerSale = product.ownerSale?.casePath === xcmgSale.casePath;
  const saleTerms = merchantOffer
    ? merchantTerms
    : isXcmgOwnerSale
      ? xcmgSale.terms.ru
      : product.approvedSale
        ? 'Новый насос в сборе. Поставка под заказ по Казахстану — 3–14 дней. Доставка — от 3 долларов США за кг, оплачивается отдельно. Предоплата 100%. Итоговую стоимость доставки согласуем до оплаты. При браке — замена через сервисный центр.'
        : '';
  const description = productSeo.description;
  const metaDescription = productSeo.metaDescription;
  const imageIsCategoryPlaceholder = catalogProductImageIsPlaceholder(product);
  const gallery = product.ownerSale?.casePath === catSale.casePath ? catSale.gallery : (product.gallery ?? []);
  const images = [...new Set([product.imageUrl, ...gallery]
    .filter(Boolean)
    .map(value => new URL(value, baseUrl).href))];
  const image = images[0];
  const schemaImages = imageIsCategoryPlaceholder ? [] : images;
  const schema = Number.isFinite(product.minPriceKzt) && isCanonicalProduct ? JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: productSeo.name,
    description,
    image: schemaImages.length ? schemaImages : undefined,
    sku: product.sku || product.id,
    category: merchantOffer ? merchantPumps.productType : undefined,
    brand: (merchantOffer?.brand || product.brand) ? { '@type': 'Brand', name: merchantOffer?.brand || product.brand } : undefined,
    mpn: merchantOffer?.mpn || product.mpn,
    itemCondition: fixedOffer ? 'https://schema.org/NewCondition' : undefined,
    url: canonical,
    additionalProperty: product.fitment ? [{
      '@type': 'PropertyValue',
      name: fitmentLabel,
      value: product.fitment,
    }] : undefined,
    offers: {
      '@type': fixedOffer ? 'Offer' : 'AggregateOffer',
      price: fixedOffer ? product.minPriceKzt : undefined,
      priceCurrency: 'KZT',
      shippingDetails: merchantOffer ? {
              "@type": "OfferShippingDetails",
              shippingRate: { "@type": "MonetaryAmount", value: merchantShippingPriceKzt, currency: "KZT" },
              shippingDestination: { "@type": "DefinedRegion", addressCountry: "KZ" },
              deliveryTime: merchantDeliveryTime,
            } : undefined,
      availability: merchantOffer ? schemaAvailability(merchantOffer.availability) : undefined,
      lowPrice: fixedOffer ? undefined : product.minPriceKzt,
      highPrice: fixedOffer ? undefined : product.maxPriceKzt ?? product.minPriceKzt,
      url: canonical,
    },
  }) : null;
  const breadcrumbSchema = (inStock || (product.categories || [product.category]).includes('engine-fuel')) ? JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Главная', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Каталог запчастей', item: `${baseUrl}/catalog/` },
      ...breadcrumbCategories.map((category, index) => ({
        '@type': 'ListItem', position: index + 3, name: category.title,
        item: `${baseUrl}/catalog/category/${category.id}/`,
      })),
      {
        '@type': 'ListItem',
        position: breadcrumbCategories.length + 3,
        name: productSeo.name,
        item: canonical,
      },
    ],
  }) : null;
  const fallback = `<main aria-label="${escapeAttr(productSeo.name)}">
  <nav aria-label="Хлебные крошки"><a href="/">ACA Hydraulic</a> / <a href="/catalog/">Каталог запчастей</a> / ${breadcrumbCategories.map(category => `<a href="/catalog/category/${category.id}/">${escapeHtml(category.title)}</a>`).join(" / ")} / ${escapeHtml(productSeo.name)}</nav>
  <nav aria-label="Разделы каталога">${productCategories.map(category => `<a href="/catalog/category/${category.id}/">${escapeHtml(category.title)}</a>`).join(' · ')}</nav>
  <h1>${escapeHtml(productSeo.name)}</h1>
  ${productSeo.name !== product.title ? `<p lang="en">${escapeHtml(product.title)}</p>` : ''}
  <p>${escapeHtml(description)}</p>
  <p><strong>${inStock ? 'В наличии' : equipmentInquiry ? 'Возможность поставки в Казахстан — по запросу. Модель, комплектацию, цену и срок согласуем в предложении.' : 'Поставка под заказ. Цену и срок подтвердим после проверки шильдика.'}</strong>${inStock ? ' на складе ACA Hydraulic. Цену подтвердим по запросу; перед продажей сверим исполнение по шильдику и присоединительным размерам.' : ''}</p>
  <h2>${escapeHtml(fitmentLabel)}</h2>
  <p>${escapeHtml(fitment)}</p>
  ${product.catalogTitle ? `<p>${escapeHtml(product.catalogTitle)}</p>` : ""}
  ${seriesNote ? `<p>${escapeHtml(seriesNote)}</p>` : ""}
  <p><strong>${escapeHtml(price)}</strong></p>
  ${product.catalogPriceNote ? `<p data-catalog-price-note>${escapeHtml(product.catalogPriceNote)}</p>` : ''}
  ${images.length ? `<section data-product-gallery><h2>${imageIsCategoryPlaceholder ? `Иллюстрация категории ${escapeHtml(productCategories[0]?.title || 'запчастей')}` : `Фото ${escapeHtml(productSeo.name)}`}</h2>${images.map((src, index) => `<img src="${escapeAttr(src)}" alt="${escapeAttr(imageIsCategoryPlaceholder ? `Иллюстрация категории ${productCategories[0]?.title || 'запчастей'}` : `${productSeo.name} — фото ${index + 1}`)}" width="900" height="900" loading="${index === 0 ? 'eager' : 'lazy'}"${index === 0 ? ' fetchpriority="high"' : ''} decoding="async">`).join('')}</section>` : ''}
  ${product.catalogImageCaption && images.length ? `<p>${escapeHtml(product.catalogImageCaption)}</p>` : ''}
  ${product.catalogVideos?.length ? `<section data-product-videos><h2>Видео осмотра</h2>${product.catalogVideos.map(video => `<figure><video controls playsinline preload="none" poster="${escapeAttr(video.poster)}" width="${video.width}" height="${video.height}" style="aspect-ratio:${video.width} / ${video.height};max-width:min(100%,${(70 * video.width) / video.height}vh);width:100%;max-height:70vh;object-fit:contain;display:block;margin-inline:auto" aria-label="${escapeAttr(video.caption)}"><source src="${escapeAttr(video.src)}" type="video/mp4"><a href="${escapeAttr(video.src)}">Открыть видео</a></video><figcaption>${escapeHtml(video.caption)}</figcaption></figure>`).join('')}</section>` : ''}
  ${product.ownerSale ? (isXcmgOwnerSale
    ? `<section><h2>Реальная поставка и установка этого насоса</h2><p>${escapeHtml(xcmgSale.terms.ru)}</p><p><a href="${xcmgSale.casePath}/">Кейс XCMG XZ200: насос 803001730</a></p>${xcmgSale.videos.map(video => `<video controls preload="none" poster="${video.poster}" width="720" height="1280"><source src="${video.src}" type="video/mp4"></video>`).join('')}</section>`
    : `<p>${escapeHtml(catSale.terms.ru)}</p><p><a href="${catSale.casePath}/">Кейс продажи нового насоса для CAT 432E</a></p><video controls preload="none" poster="${catSale.poster}" width="960" height="540"><source src="${catSale.video}" type="video/mp4"></video>`
  ) : ''}
  ${product.ownerProduct ? `<section><h2>Подтверждено по реальному товару</h2><ul><li>HANDOK HYDRAULIC, модель H5V80DTP-12T.</li><li>Номер детали YKSKR-9K00, маркировка Made in Korea.</li><li>Цена 2 530 000 ₸, доставка по Казахстану включена.</li></ul><p><a href="/cases/postavka-zamena-gidronasosa/#hitachi-order">Реальный заказ HANDOK для Hitachi ZX160W</a></p><p><a href="/blog/k5v80dtp-handok-hitachi-zx160w/">Как проверить H5V80DTP и K5V80DTP перед заказом</a></p></section>` : ''}
  ${product.ownerEvidence ? `<section data-owner-evidence><h2>${escapeHtml(product.ownerEvidence.heading)}</h2><figure>${image ? `<img src="${escapeAttr(image)}" alt="${escapeAttr(product.ownerEvidence.photoAlt || productSeo.name)}" width="900" height="655" loading="lazy">` : ''}<figcaption>${escapeHtml(product.ownerEvidence.photoCaption)}</figcaption></figure><ul>${product.ownerEvidence.facts.map(fact => `<li>${escapeHtml(fact)}</li>`).join('')}</ul></section>` : ''}
  ${isHuscoOwnerCase ? `<section data-owner-case><h2>Этот распределитель продали и установили на HIDROMEK HMK 102B</h2><p>На снятом узле подтверждены HUSCO C16E303, F18/22233 и 6600-E163 A00. После монтажа технику запустили и проверили работу заднего оборудования.</p><p><a href="${huscoCase.casePath}/">Кейс установки HUSCO C16E303 на HIDROMEK 102B</a></p>${huscoCase.videos.map(video => `<video controls playsinline preload="none" poster="${escapeAttr(video.poster)}" width="360" height="640"><source src="${escapeAttr(video.src)}" type="video/mp4"></video>`).join('')}</section>` : ''}
  ${saleTerms ? `<p>${escapeHtml(saleTerms)}</p>` : ''}
  <section data-product-selection><h2>Что прислать для подбора этой запчасти</h2>
  <p>${escapeHtml(catalogProductSelection(product))}</p>
  <p>Укажите количество, город и нужную дату. Совпадения только модели техники недостаточно: исполнение, комплектацию, цену и срок поставки подтверждаем до оплаты.</p></section>
  <p>${escapeHtml(product.catalogQualityNote || 'Доступны оригинальные, OEM и проверенные аналоговые варианты. Конкретный вариант, наличие, срок доставки и гарантия подтверждаются после проверки.')}</p>
  <p><a data-aca-contact-event="catalog_whatsapp_click" data-aca-item-id="${escapeAttr(product.id)}" data-aca-item-category="${escapeAttr(product.category)}" data-aca-contact-source="static_product_page" href="https://wa.me/77714177925?text=${encodeURIComponent(`Здравствуйте. Нужна цена и срок на ${productSeo.name}.\nТехника: ____\n${selfUrl}\nФото шильдика пришлю в чате.`)}">Получить цену и срок</a></p>
      ${isHydraulicPump ? `<section data-pump-product-navigation><h2>Бренд и подбор исполнения гидронасоса</h2><p>Сверим полный артикул, шильдик, вал, фланец, порты, вращение и регулятор до подтверждения заказа. Брендовая ссылка показывается по сохранённому производителю или однозначной маркировке производителя насоса в названии; совместимость подтверждаем отдельно.</p><nav aria-label="Бренд и подбор гидронасоса"><ul>${productBrandLanding ? `<li><a href="/catalog/brand/${productBrandLanding.slug}/">${productBrandLanding.matchSource === 'manufacturer' ? `Насосы бренда ${escapeHtml(product.brand || productBrandLanding.name)}` : `Насосы бренда ${escapeHtml(productBrandLanding.name)} — по названию карточки`}</a></li>` : ''}<li><a data-aca-contact-event="catalog_whatsapp_click" data-aca-item-id="${escapeAttr(product.id)}" data-aca-item-category="${escapeAttr(product.category)}" data-aca-contact-source="static_pump_selection" href="https://wa.me/77714177925?text=${encodeURIComponent(`Здравствуйте. Нужен подбор гидронасоса ${productSeo.name}.\nТехника: ____\n${selfUrl}\nФото шильдика пришлю в чате.`)}">Отправить шильдик для подбора</a></li></ul></nav><nav aria-label="Статьи перед покупкой насоса"><ul><li><a href="/blog/zapchasti-po-nomeru-i-shildiku/">Какие номера и фото нужны для подбора</a></li><li><a href="/blog/remont-ili-zamena-gidronasosa/">Ремонт или замена гидронасоса</a></li><li><a href="/cases/sany-sy365h-zamena-gidronasosa-video/">Видео: поставка, замена и запуск SANY SY365H</a></li></ul></nav></section>` : ''}
</main>`;

  let html = indexHtml
    .replace(/<script\b[^>]*\bdata-static-page-schema[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<script\b[^>]*\bdata-static-breadcrumb-schema[^>]*>[\s\S]*?<\/script>/gi, '');
  html = setTag(html, /<title[^>]*>.*?<\/title>/is, `<title>${escapeHtml(title)}</title>`);
  html = setTag(html, /<meta(?=[^>]*\bname=["']description["'])[^>]*>/i, `<meta name="description" content="${escapeAttr(metaDescription)}">`);
  html = html.replace(/<link(?=[^>]*\brel=["']canonical["'])[^>]*>\s*/gi, '');
  html = html.replace('</head>', `<link data-rh="true" rel="canonical" href="${canonical}">\n</head>`);
  html = setTag(html, /<meta(?=[^>]*\bproperty=["']og:url["'])[^>]*>/i, `<meta property="og:url" content="${canonical}">`);
  html = setTag(html, /<meta(?=[^>]*\bproperty=["']og:title["'])[^>]*>/i, `<meta property="og:title" content="${escapeAttr(title)}">`);
  html = setTag(html, /<meta(?=[^>]*\bproperty=["']og:description["'])[^>]*>/i, `<meta property="og:description" content="${escapeAttr(metaDescription)}">`);
  if (image && !imageIsCategoryPlaceholder) {
    html = setTag(html, /<meta(?=[^>]*\bproperty=["']og:image["'])[^>]*>/i, `<meta property="og:image" content="${escapeAttr(image)}">`);
  html = setTag(html, /<meta(?=[^>]*\bproperty=["']og:image:type["'])[^>]*>/i, `<meta property="og:image:type" content="${imageMimeType(image)}">`);
    html = setTag(html, /<meta(?=[^>]*\bproperty=["']og:image:alt["'])[^>]*>/i, `<meta property="og:image:alt" content="${escapeAttr(productSeo.name)}">`);
    html = setTag(html, /<meta(?=[^>]*\b(?:name|property)=["']twitter:image["'])[^>]*>/i, `<meta name="twitter:image" content="${escapeAttr(image)}">`);
  }
  html = html.replace(/<meta(?=[^>]*\bproperty=["']og:image:(?:width|height)["'])[^>]*>\s*/gi, '');
  if (image && (image.includes('/catalog-assets/priority-products/') || image.includes('ai-azamat95.github.io/acahydraulic-catalog-images/'))) {
    html = html.replace('</head>', '<meta property="og:image:width" content="1000"><meta property="og:image:height" content="1000">\n</head>');
  } else if (imageIsCategoryPlaceholder) {
    html = html.replace('</head>', '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">\n</head>');
  }
  html = setTag(html, /<meta(?=[^>]*\b(?:name|property)=["']twitter:title["'])[^>]*>/i, `<meta name="twitter:title" content="${escapeAttr(title)}">`);
  html = setTag(html, /<meta(?=[^>]*\b(?:name|property)=["']twitter:description["'])[^>]*>/i, `<meta name="twitter:description" content="${escapeAttr(metaDescription)}">`);
  html = setTag(html, /<meta(?=[^>]*\b(?:name|property)=["']twitter:url["'])[^>]*>/i, `<meta name="twitter:url" content="${escapeAttr(canonical)}">`);
  if (schema) {
    html = html.replace('</head>', `<script type="application/ld+json" data-static-product-schema data-rh="true">${schema}</script>\n</head>`);
  }
  if (breadcrumbSchema) {
    html = html.replace('</head>', `<script type="application/ld+json" data-static-breadcrumb-schema data-rh="true">${breadcrumbSchema}</script>\n</head>`);
  }
  html = setRootFallback(html, fallback);
  html = html.replace(/<(title|meta|link)\b([^>]*?)>/gi, (tag, name, attrs) => {
    const managed = name.toLowerCase() === 'title' || /(?:name|property)=["'](?:description|robots|og:[^"']+|twitter:[^"']+)["']/i.test(attrs) || /rel=["']canonical["']/i.test(attrs);
    return managed && !/\bdata-rh=/i.test(attrs) ? `<${name} data-rh="true"${attrs}>` : tag;
  });
  return html;
}

for (const product of products) {
  const productDir = path.join(outDir, 'catalog', product.handle);
  fs.mkdirSync(productDir, { recursive: true });
  fs.writeFileSync(path.join(productDir, 'index.html'), productPage(product));
}

const sitemapProducts = products.filter(product => !catalogCanonicalAliases[product.handle]);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapProducts.map((product) => `  <url>
    <loc>${baseUrl}/catalog/${product.handle}/</loc>
    <lastmod>${productLastmod(product)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>`).join('\n')}
</urlset>\n`;
fs.writeFileSync(path.join(outDir, 'sitemap-products.xml'), sitemap);
console.log(`Created ${products.length} static catalog routes and ${sitemapProducts.length} canonical sitemap entries`);

import landings from './catalog-landings.json' with { type: 'json' };
import { catalogProductIsPumpListing } from './catalog-product-seo.mjs';

export const brandCatalogs = landings.brands;
export const brandCatalogPath = brand => brand.canonicalPath || `/catalog/brand/${brand.slug}/`;
const compact = value => String(value || '').normalize('NFKC').toLowerCase().replace(/[^а-яёa-z0-9]/g, '').replace(/а/g, 'a');
const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function stockCatalogProducts(rows, catalog = []) {
  // Match the published stock generator's existing destinations. Never merge
  // catalogue records by OEM: different executions can share a reference.
  const published = new Map();
  for (const product of catalog) for (const code of [product.sku, product.mpn]) {
    if (code && product.handle) published.set(code.trim().toUpperCase(), `/catalog/${product.handle}/`);
  }
  return rows.map(([sku, name, available, media]) => {
    const dana = /\b(dana|spicer)\b/i.test(name);
    const carraro = /carraro/i.test(name);
    const slug = sku.toLowerCase().replaceAll('/', '-').replaceAll('а', 'a');
    return {
      id: `stock-${slug}`, handle: `stock-${slug}`, sku,
      title: media?.title || (name.includes(sku) ? name : `${sku} · ${name}`),
      catalogDescription: name, model: media?.model,
      stockPath: published.get(sku.toUpperCase()) || `${dana ? '/dana-spicer/' : '/stock/'}${slug}/`,
      category: 'stock', fitment: null, chunk: 0,
      tags: dana ? ['Dana Spicer', 'Дана Спайсер'] : carraro ? ['Carraro', 'Карраро'] : [],
      available, minPriceKzt: null, maxPriceKzt: null,
      imageUrl: media?.photos?.[0]?.[0] || null,
      ...(available ? { ownerInventory: { availability: 'in_stock', confirmedOn: media?.confirmedOn || '2026-11-12' } } : {}),
    };
  });
}

export const brandProductHref = product => product.stockPath || `/catalog/${product.handle}/`;
export function productsForBrand(products, stock, brand) {
  const seen = new Set();
  return [...products, ...stock].filter(product => {
    const text = [product.title, product.fitment, ...(product.tags || [])].filter(Boolean).join(' ');
    if (!brand.aliases.some(alias => new RegExp(`(^|[^a-z0-9])${escapeRegExp(alias)}([^a-z0-9]|$)`, 'i').test(text))) return false;
    const key = brandProductHref(product);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function brandProductKind(product, brand) {
  const categories = product.categories || [product.category];
  const text = `${product.catalogDescription || ''} ${product.title}`.toLowerCase();
  if (brand.kind === 'transmission') {
    if (/мост.*(?:сборе|assembly)/i.test(text)) return 'axles';
    if (/сальник|уплотн|манжет|seal/i.test(text)) return 'seals';
    if (/подшипник|bearing/i.test(text)) return 'bearings';
    if (/вал|кардан|крестовин|shaft/i.test(text)) return 'shafts';
    if (/шестер|водило|редуктор|сателлит|главная пара|gear/i.test(text)) return 'gears';
    return 'parts';
  }
  if (categories.includes('hydraulic-motors') || /90M075|\bBK99206\b/.test(text.toUpperCase())) return 'motors';
  if (catalogProductIsPumpListing(product)) return 'pumps';
  if (categories.some(id => ['control-valves', 'main-control-valves'].includes(id))) return 'valves';
  if (brand.kind === 'hydraulics') return 'parts';
  if (categories.includes('construction-machinery')) return 'machines';
  if (categories.includes('attachments')) return 'attachments';
  if (categories.includes('fuel-injectors')) return 'injectors';
  if (categories.includes('fuel-pumps')) return 'fuel-pumps';
  if (categories.includes('seals-filters')) return 'seals';
  if (categories.some(id => ['electrical', 'controllers', 'monitors', 'wiring-harnesses'].includes(id))) return 'electrical';
  if (categories.some(id => ['engine-fuel', 'engine-rebuild-kits', 'turbochargers', 'air-compressors', 'fuel-common-rails'].includes(id))) return 'engine';
  return 'parts';
}

export const brandKindLabels = {
  pumps: 'Насосы', motors: 'Гидромоторы', parts: 'Комплектующие', valves: 'Распределители',
  axles: 'Мосты в сборе', seals: 'Уплотнения и фильтры', bearings: 'Подшипники', shafts: 'Валы и карданы', gears: 'Детали редукторов',
  machines: 'Техника', attachments: 'Навесное оборудование', injectors: 'Форсунки', 'fuel-pumps': 'Топливные насосы', electrical: 'Электрика', engine: 'Детали двигателя',
};
export function brandFacets(products, brand) {
  return Object.entries(brandKindLabels).flatMap(([id, label]) => {
    const count = products.filter(product => brandProductKind(product, brand) === id).length;
    return count ? [{ id, label: brand.kind === 'transmission' && id === 'seals' ? 'Сальники и уплотнения' : label, count }] : [];
  });
}

export function selectBrandProducts(products, brand, search = '') {
  const params = new URLSearchParams(search);
  const query = params.get('q')?.trim() || '';
  const category = params.get('category') || '';
  const type = params.get('type') || '';
  const key = compact(query);
  const tokens = query.split(/\s+/).map(compact).filter(Boolean);
  const selected = products.filter(product => {
    if (category && !(product.categories || [product.category]).includes(category)) return false;
    if (type && brandProductKind(product, brand) !== type) return false;
    const text = compact([product.sku, product.mpn, product.model, product.title, product.fitment, ...(product.tags || [])].join(' '));
    return !query || text.includes(key) || tokens.every(token => text.includes(token));
  });
  const sort = params.get('sort') || 'relevance';
  if (sort === 'sku') selected.sort((a, b) => (a.mpn || a.sku).localeCompare(b.mpn || b.sku, 'ru', { numeric: true }));
  else if (sort === 'price-asc' || sort === 'price-desc') selected.sort((a, b) => {
    if (a.minPriceKzt === null) return b.minPriceKzt === null ? 0 : 1;
    if (b.minPriceKzt === null) return -1;
    return (a.minPriceKzt - b.minPriceKzt) * (sort === 'price-desc' ? -1 : 1);
  });
  else if (key) selected.sort((a, b) => Number([b.sku, b.mpn, b.model].some(code => compact(code) === key)) - Number([a.sku, a.mpn, a.model].some(code => compact(code) === key)));
  return selected;
}

export function brandFilterHref(brand, search, changes) {
  const params = new URLSearchParams(search);
  for (const [key, value] of Object.entries(changes)) {
    if (value) params.set(key, String(value)); else params.delete(key);
  }
  if (!('page' in changes)) params.delete('page');
  const suffix = params.toString();
  return `${brandCatalogPath(brand)}${suffix ? `?${suffix}` : ''}`;
}

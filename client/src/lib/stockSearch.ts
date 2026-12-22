import rows from "@shared/stock-parts.json";
import type { CatalogIndexProduct } from "@/types/catalog";

type StockRow = [string, string, boolean, {title: string; model?: string; confirmedOn?: string; photos: string[][]}?];

function compact(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[^а-яёa-z0-9]/g, "").replace(/а/g, "a");
}

const stock = (rows as StockRow[]).map(([sku, name, available, media]) => {
  const dana = /\b(dana|spicer)\b/i.test(name);
  const slug = sku.toLowerCase().replaceAll("/", "-").replaceAll("а", "a");
  const title = media?.title || (name.includes(sku) ? name : sku + " · " + name);
  const tags = dana ? ["Dana Spicer", "Дана Спайсер"] : [/carraro/i.test(name) ? "Карраро" : ""];
  const product: CatalogIndexProduct = {
    id: "stock-" + slug, handle: "stock-" + slug, title, sku, available, tags, model: media?.model,
    stockPath: (dana ? "/dana-spicer/" : "/stock/") + slug + "/",
    category: "stock", fitment: null, chunk: 0, minPriceKzt: null, maxPriceKzt: null,
    imageUrl: media?.photos?.[0]?.[0] ?? null,
    ...(available ? {ownerInventory: {availability: "in_stock", confirmedOn: media?.confirmedOn ?? "2026-11-12"}} : {}),
  };
  const terms = [sku, name, ...tags].join(" ").toLowerCase();
  return {product, code: compact(sku), terms, searchable: [sku, name, ...tags].map(compact).join(" ")};
});

export function mergeStock(matches: CatalogIndexProduct[], query: string, brand = "") {
  const key = compact(query);
  if (!key && !brand) return matches;
  const all = query.trim().toLowerCase() === "склад";
  const words = query.split(/\s+/).map(compact).filter(Boolean);
  const exact: CatalogIndexProduct[] = [];
  const others: CatalogIndexProduct[] = [];
  const seen = new Set(matches.flatMap(p => [p.sku, p.mpn].filter(Boolean).map(v => v!.toUpperCase())));
  for (const {product, code, terms, searchable} of stock) {
    if (brand && !terms.includes(brand.toLowerCase())) continue;
    if (!all && seen.has(product.sku.toUpperCase())) continue;
    if (key === code || (product.model && key === compact(product.model))) exact.push(product);
    else if (all || (key && searchable.includes(key)) || words.every(w => searchable.includes(w))) others.push(product);
  }
  return all ? [...exact, ...others] : [...exact, ...matches, ...others];
}

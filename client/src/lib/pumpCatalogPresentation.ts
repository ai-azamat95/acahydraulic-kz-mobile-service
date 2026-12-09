import { catalogProductName } from "@shared/catalog-product-seo.mjs";
import type { CatalogLanguage } from "@/content/partsCatalog";
import type { CatalogIndexProduct } from "@/types/catalog";

const reviewed401: Record<string, { series: string; machine: string }> = {
  "ACA-240820-10": { series: "K3V112DT", machine: "Doosan DH220LC" },
  "ACA-250408-25": { series: "K3V112DT", machine: "S225LC-V" },
  "ACA-250408-43": { series: "K3V112DTP", machine: "S225LC-V / S225NLC-V" },
};

/** Short display copy only. Preserve the catalog record, title and SEO metadata used elsewhere. */
export function pumpCatalogPresentation(product: CatalogIndexProduct, language: CatalogLanguage) {
  const reviewed = Object.hasOwn(reviewed401, product.sku) ? reviewed401[product.sku] : undefined;
  if (reviewed && language === "ru" && /\b401-00356A\b/i.test(product.catalogTitle || product.title)) {
    return { title: `Гидронасос ${reviewed.series}`, machine: reviewed.machine, oem: "401-00356A" };
  }
  return { title: catalogProductName(product, language), machine: product.fitment, oem: product.mpn };
}

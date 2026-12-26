import type { CatalogIndexProduct } from "../client/src/types/catalog";
export type BrandCatalog = {
  slug: string;
  name: string;
  aliases: string[];
  kind: string;
  title: string;
  seoTitle?: string;
  description: string;
  intro: string;
  heroAction?: string;
  modifiedDate?: string;
  canonicalPath?: string;
  excludedStockSkus?: string[];
  overviews?: {
    canonicalPath: string;
    title: string;
    description: string;
    intro: string;
    overviewLinks: { href: string; label: string }[];
  }[];
  overviewLinks?: { href: string; label: string }[];
};
export type BrandFacet = { id: string; label: string; count: number };
export type BrandRelatedLink = { href: string; label: string; count: number };
export function brandRelatedLinks(
  catalog: CatalogIndexProduct[],
  matches: CatalogIndexProduct[],
  brand: BrandCatalog,
  extractModels: (
    text: string
  ) => { slug: string; brand: string; label: string }[]
): BrandRelatedLink[];
export const brandCatalogs: BrandCatalog[];
export const brandCatalogViews: BrandCatalog[];
export function brandViewForPath(
  brand: BrandCatalog,
  pathname: string
): BrandCatalog;
export const brandKindLabels: Record<string, string>;
export function brandCatalogPath(
  brand: Pick<BrandCatalog, "slug" | "canonicalPath">
): string;
export function stockCatalogProducts(
  rows: unknown[],
  catalog?: CatalogIndexProduct[]
): CatalogIndexProduct[];
export function brandProductHref(product: CatalogIndexProduct): string;
export function brandCardReferences(product: CatalogIndexProduct): string[];
export function productsForBrand(
  products: CatalogIndexProduct[],
  stock: CatalogIndexProduct[],
  brand: BrandCatalog
): CatalogIndexProduct[];
export function brandProductKind(
  product: CatalogIndexProduct,
  brand: BrandCatalog
): string;
export function brandFacets(
  products: CatalogIndexProduct[],
  brand: BrandCatalog
): BrandFacet[];
export function selectBrandProducts(
  products: CatalogIndexProduct[],
  brand: BrandCatalog,
  search?: string
): CatalogIndexProduct[];
export function brandFilterHref(
  brand: BrandCatalog,
  search: string,
  changes: Record<string, string | number>
): string;

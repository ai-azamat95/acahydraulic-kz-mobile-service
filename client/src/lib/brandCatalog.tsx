import { createContext, useContext, useEffect, useState } from "react";
import {
  brandFacets,
  brandProductHref,
  productsForBrand,
  stockCatalogProducts,
  brandRelatedLinks,
  type BrandCatalog,
  type BrandFacet,
  type BrandRelatedLink,
} from "@shared/brand-catalog.mjs";
import { catalogProductName } from "@shared/catalog-product-seo.mjs";
import type { CatalogIndexProduct } from "@/types/catalog";
import { publicAsset } from "@/lib/assets";
import { extractModelLandings } from "@/lib/catalogLandings";

type BrandDataset = {
  products: CatalogIndexProduct[];
  related: BrandRelatedLink[];
};

export type BrandSeed = {
  slug: string;
  products: CatalogIndexProduct[];
  total: number;
  facets: BrandFacet[];
  links: { href: string; name: string }[];
  indexUrl: string;
  related: BrandRelatedLink[];
};
export const BrandBuildContext = createContext<Record<string, BrandDataset>>(
  {}
);
// Preserve typing that began in the static form before its client loaded.
export const BrandDraftContext = createContext<string | undefined>(undefined);
export function makeBrandSeed(
  brand: BrandCatalog,
  products: CatalogIndexProduct[],
  indexUrl: string,
  related: BrandRelatedLink[] = []
): BrandSeed {
  return {
    slug: brand.slug,
    products: products.slice(0, 10),
    total: products.length,
    facets: brandFacets(products, brand),
    links: products.map(product => ({
      href: brandProductHref(product),
      name: catalogProductName(product, "ru"),
    })),
    indexUrl,
    related,
  };
}
function readSeed(slug: string): BrandSeed | undefined {
  if (typeof document === "undefined") return;
  try {
    const text = document.getElementById(`aca-brand-seed-${slug}`)?.textContent;
    if (text) return JSON.parse(text);
  } catch {
    /* Invalid/stale seed falls back to the scoped index. */
  }
}
const requests = new Map<string, Promise<BrandDataset>>();
async function getJson(url: string) {
  const response = await fetch(publicAsset(url));
  if (!response.ok) throw new Error(`Catalog HTTP ${response.status}`);
  return response.json();
}
async function loadProducts(
  brand: BrandCatalog,
  seed?: BrandSeed
): Promise<BrandDataset> {
  if (import.meta.env.DEV) {
    const [catalog, stock] = await Promise.all([
      getJson("/catalog-data/search-index.json"),
      import("@shared/stock-parts.json"),
    ]);
    const products = productsForBrand(
      catalog,
      stockCatalogProducts(stock.default, catalog),
      brand
    );
    return {
      products,
      related: brandRelatedLinks(
        catalog,
        products,
        brand,
        extractModelLandings
      ),
    };
  }
  const url =
    seed?.indexUrl ||
    (await getJson("/catalog-data/brand-indexes/manifest.json"))[brand.slug];
  if (!url) return { products: [], related: [] };
  return getJson(url);
}
export function useBrandCatalog(brand: BrandCatalog) {
  const buildData = useContext(BrandBuildContext)[brand.slug];
  const buildProducts = buildData?.products;
  const [state, setState] = useState(() => {
    const seed = readSeed(brand.slug);
    return {
      slug: brand.slug,
      products: buildProducts || seed?.products || [],
      related: buildData?.related || seed?.related || [],
      seed,
      complete: Boolean(buildProducts),
      error: false,
    };
  });
  const [attempt, setAttempt] = useState(0);
  const current =
    state.slug === brand.slug
      ? state
      : {
          slug: brand.slug,
          products: [],
          related: [],
          seed: readSeed(brand.slug),
          complete: false,
          error: false,
        };
  useEffect(() => {
    if (buildProducts) return;
    let active = true;
    const seed = readSeed(brand.slug);
    setState({
      slug: brand.slug,
      products: seed?.products || [],
      related: seed?.related || [],
      seed,
      complete: false,
      error: false,
    });
    if (!requests.has(brand.slug))
      requests.set(brand.slug, loadProducts(brand, seed));
    requests
      .get(brand.slug)!
      .then(dataset => {
        if (active)
          setState({
            slug: brand.slug,
            ...dataset,
            seed,
            complete: true,
            error: false,
          });
      })
      .catch(() => {
        requests.delete(brand.slug);
        if (active) setState(previous => ({ ...previous, error: true }));
      });
    return () => {
      active = false;
    };
  }, [brand.slug, attempt, buildProducts]);
  return { ...current, retry: () => setAttempt(value => value + 1) };
}

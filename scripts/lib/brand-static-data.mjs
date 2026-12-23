import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import {
  brandCatalogs,
  productsForBrand,
  stockCatalogProducts,
  brandRelatedLinks,
} from "../../shared/brand-catalog.mjs";
import { extractModelLandings } from "./catalog-landings.mjs";

let cached;
export function getBrandStaticData() {
  if (cached) return cached;
  const root = path.resolve("dist/public/catalog-data");
  const manifest = JSON.parse(
    fs.readFileSync(path.join(root, "manifest.json"), "utf8")
  );
  const products = Array.from({ length: manifest.chunkCount }, (_, i) =>
    JSON.parse(
      fs.readFileSync(
        path.join(root, `search-index-${String(i + 1).padStart(3, "0")}.json`),
        "utf8"
      )
    )
  ).flat();
  const stock = stockCatalogProducts(
    JSON.parse(
      fs.readFileSync(path.resolve("shared/stock-parts.json"), "utf8")
    ),
    products
  );
  const byBrand = Object.fromEntries(
    brandCatalogs.map(brand => [
      brand.slug,
      productsForBrand(products, stock, brand),
    ])
  );
  const output = path.join(root, "brand-indexes");
  fs.mkdirSync(output, { recursive: true });
  const indexes = {};
  const datasets = {};
  for (const [slug, rows] of Object.entries(byBrand)) {
    datasets[slug] = {
      products: rows,
      related: brandRelatedLinks(
        products,
        rows,
        brandCatalogs.find(brand => brand.slug === slug),
        extractModelLandings
      ),
    };
    const json = JSON.stringify(datasets[slug]);
    const hash = createHash("sha256").update(json).digest("hex").slice(0, 12);
    indexes[slug] = `/catalog-data/brand-indexes/${slug}.${hash}.json`;
    fs.writeFileSync(path.join(output, `${slug}.${hash}.json`), json);
  }
  fs.writeFileSync(path.join(output, "manifest.json"), JSON.stringify(indexes));
  cached = { byBrand, indexes, datasets };
  return cached;
}

import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import {
  brandCatalogs,
  brandCardReferences,
  brandCatalogPath,
  brandFilterHref,
  brandProductKind,
  productsForBrand,
  selectBrandProducts,
  stockCatalogProducts,
} from "../shared/brand-catalog.mjs";
const products = JSON.parse(
  fs.readFileSync("client/public/catalog-data/search-index.json", "utf8")
);
const stock = stockCatalogProducts(
  JSON.parse(fs.readFileSync("shared/stock-parts.json", "utf8")),
  products
);
const dana = {
  slug: "dana-spicer",
  canonicalPath: "/dana-spicer/",
  aliases: ["dana", "spicer"],
  kind: "transmission",
};
const carraro = { slug: "carraro", aliases: ["carraro"], kind: "transmission" };
const danfoss = { slug: "danfoss", aliases: ["danfoss"], kind: "hydraulics" };

test("Dana and Carraro have independent collections and preserve existing stock URLs", () => {
  const d = productsForBrand(products, stock, dana),
    c = productsForBrand(products, stock, carraro);
  assert.ok(d.length > 0 && c.length > 0);
  assert.ok(
    d.some(
      p => p.sku === "198131-EXP" && p.stockPath === "/dana-spicer/198131-exp/"
    )
  );
  assert.ok(
    c.some(p => p.sku === "441509" && p.stockPath === "/stock/441509/")
  );
  assert.ok(!d.some(p => p.sku === "441509"));
  assert.ok(!c.some(p => p.sku === "198131-EXP"));
  assert.equal(
    new Set(d.map(p => p.stockPath || `/catalog/${p.handle}/`)).size,
    d.length
  );
});
test("exact reference search finds the real Danfoss pump and does not classify motors as pumps", () => {
  const rows = productsForBrand(products, stock, danfoss);
  const found = selectBrandProducts(rows, danfoss, "?q=83073386");
  assert.equal(found.length, 1);
  assert.equal(found[0].handle, "pump-danfoss-83073386");
  assert.equal(brandProductKind(found[0], danfoss), "pumps");
  const motor = rows.find(p => p.title.includes("90M075"));
  assert.ok(motor);
  assert.equal(brandProductKind(motor, danfoss), "motors");
  assert.ok(
    !selectBrandProducts(rows, danfoss, "?type=pumps").some(
      p => p.id === motor.id
    )
  );
});
test("different executions with the same OEM reference retain separate product destinations", () => {
  const variants = products.filter(p => /31n9-10010/i.test(p.handle));
  assert.equal(variants.length, 2);
  const brand = { aliases: ["31n9-10010"] };
  const result = productsForBrand(variants, [], brand);
  assert.equal(result.length, 2);
  assert.notEqual(result[0].handle, result[1].handle);
});
test("filter and pagination links keep advertising parameters and the canonical brand path", () => {
  const href = brandFilterHref(
    dana,
    "?q=old&page=3&gclid=example&utm_source=google&category=stock",
    { q: "198131-EXP" }
  );
  const url = new URL(href, "https://acahydraulic.kz");
  assert.equal(url.pathname, "/dana-spicer/");
  assert.equal(url.searchParams.get("gclid"), "example");
  assert.equal(url.searchParams.get("utm_source"), "google");
  assert.equal(url.searchParams.get("category"), "stock");
  assert.equal(url.searchParams.has("page"), false);
  assert.equal(brandCatalogPath(carraro), "/catalog/brand/carraro/");
});

test("nested pump categories stay pumps, Carraro carriers stay reducer parts and promotional stock stays outside the parts collection", () => {
  const rex = brandCatalogs.find(brand => brand.slug === "rexroth");
  for (const product of products.filter(
    product =>
      /Hydraulic (?:Gear|Piston) Pump/i.test(product.title) &&
      /rexroth/i.test(product.title)
  )) {
    assert.equal(brandProductKind(product, rex), "pumps", product.sku);
  }
  const carraro = brandCatalogs.find(brand => brand.slug === "carraro");
  const rows = productsForBrand(products, stock, carraro);
  assert.equal(
    brandProductKind(
      rows.find(product => product.sku === "441509"),
      carraro
    ),
    "gears"
  );
  assert.equal(
    brandProductKind(
      rows.find(product => product.sku === "133757"),
      carraro
    ),
    "seals"
  );
  for (const sku of carraro.excludedStockSkus) {
    assert(
      stock.some(product => product.sku === sku),
      `original stock retained: ${sku}`
    );
    assert(
      !rows.some(product => product.sku === sku),
      `not a spare part: ${sku}`
    );
  }
});

test("cards keep full source references even when an imported record has no MPN field", () => {
  const product = products.find(product =>
    product.title.includes("VOE11886357")
  );
  assert(product);
  const references = brandCardReferences(product);
  assert(references.includes("VOE11886357"));
  assert(references.includes("A10V074"));
  const pump = products.find(product => product.mpn === "83073386");
  assert(
    brandCardReferences(pump).includes(
      "D1P-130-L-A-TPSN-T-D4-N1-NN-NNN-350-20-NN-FS-FS-NNN-NNN"
    )
  );
});

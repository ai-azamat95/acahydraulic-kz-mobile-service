import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { stockCatalogProducts, brandProductHref } from "../shared/brand-catalog.mjs";

const rows = JSON.parse(fs.readFileSync("shared/stock-parts.json", "utf8"));
const row = rows.find(row => row[0] === "144488");
const product = stockCatalogProducts(rows).find(product => product.sku === "144488");

test("144488 uses its own number without unverified 144374 and 131213 aliases", () => {
  assert.match(row[1], /\b144488\b/);
  assert.doesNotMatch(row[1], /144374|131213/);
  assert.match(product.title, /144488/);
  assert.doesNotMatch(JSON.stringify(product), /144374|131213/);
});

test("the name correction preserves the existing stock identity and commercial state", () => {
  assert.equal(rows.length, 893);
  assert.equal(row.length, 3, "no photos or new metadata are attached");
  assert.equal(row[2], true);
  assert.equal(product.id, "stock-144488");
  assert.equal(product.sku, "144488");
  assert.equal(brandProductHref(product), "/stock/144488/");
  assert.equal(product.available, true);
  assert.equal(product.minPriceKzt, null);
  assert.equal(product.maxPriceKzt, null);
  assert.equal(product.imageUrl, null);
  assert.equal(product.fitment, null);
  assert.deepEqual(product.tags, [], "no new brand association is introduced");
});

test("published stock markup and WhatsApp draft use the corrected identity", () => {
  const read = route => fs.readFileSync(`dist/public${route}index.html`, "utf8");
  const listing = read("/stock/");
  const entry = listing.match(/<a class="item" href="\/stock\/144488\/">[\s\S]*?<\/a>/)?.[0];
  assert(entry);
  assert(entry.includes(row[1]));
  assert.doesNotMatch(entry, /144374|131213/);

  const detail = read("/stock/144488/");
  const article = detail.match(/<article>[\s\S]*?<\/article>/)?.[0];
  assert(article);
  assert(article.includes(row[1]));
  assert.doesNotMatch(article, /144374|131213/);
  const href = article.match(/href="(https:\/\/wa\.me\/[^\"]+)"/)?.[1];
  const url = new URL(href);
  assert.equal(url.hostname, "wa.me");
  assert.equal(url.pathname, "/77714177925");
  const draft = url.searchParams.get("text");
  assert(draft.includes("144488") && draft.includes(row[1]));
  assert.doesNotMatch(draft, /144374|131213/);
  assert(detail.includes('rel="canonical" href="https://acahydraulic.kz/stock/144488/"'));
  assert.equal((detail.match(/<h1\b/g) || []).length, 1);
  assert.match(detail, /В наличии · Цена по запросу/);
  const schemas = [...detail.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
  assert(!schemas.some(schema => JSON.stringify(schema).includes('"@type":"Offer"')), "no fabricated price or offer is added");
  const sitemap = fs.readFileSync("dist/public/sitemap-stock.xml", "utf8");
  assert.equal((sitemap.match(/<loc>https:\/\/acahydraulic\.kz\/stock\/144488\/<\/loc>/g) || []).length, 1);
});

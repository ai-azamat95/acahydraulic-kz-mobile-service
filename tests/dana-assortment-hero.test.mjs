import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { brandCatalogs, brandCatalogPath } from "../shared/brand-catalog.mjs";

const read = route => fs.readFileSync(`dist/public${route}index.html`, "utf8");
const clean = html => html.replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
const source = JSON.parse(fs.readFileSync("shared/stock-parts.json", "utf8"));
const photos = [
  ["112.06.007.07", "/stock-images/dana-112-06-007-07-front.webp"],
  ["211.24.625.03", "/stock-images/dana-211-24-625-03.webp"],
  ["212.06.624.31", "/stock-images/dana-212-06-624-31-shaft.webp"],
];

test("Dana's static hero shows only the three published assortment photographs", () => {
  const html = clean(read("/dana-spicer/"));
  const hero = html.match(/<section[^>]*data-aca-landing-visual="dana-assortment"[\s\S]*?<\/section>/)?.[0];
  assert(hero, "assortment is present before client execution");
  assert.equal((hero.match(/<h1\b/g) || []).length, 1);
  assert.equal((hero.match(/<img\b/g) || []).length, 3);
  assert.match(hero, /<source media="\(max-width: 767px\)" srcSet="\/stock-images\/dana-212-06-624-31-joint\.webp"/);
  const shaft = source.find(row => row[0] === "212.06.624.31");
  assert(shaft[3].photos.some(photo => photo[0] === "/stock-images/dana-212-06-624-31-joint.webp"));
  assert.doesNotMatch(hero, /<video\b|Hitachi|CAT 325C|aca-landing-visual__case|generated_images/);
  assert.match(hero, /href="#catalog-search"[^>]*>Подобрать мост или КПП по шильдику<\/a>/);
  for (const [sku, image] of photos) {
    const row = source.find(row => row[0] === sku);
    assert(row[3].photos.some(photo => photo[0] === image));
    assert(hero.includes(`data-dana-hero-sku="${sku}"`));
    const tag = (hero.match(/<img\b[^>]*>/g) || []).find(tag => tag.includes(`src="${image}"`));
    assert(tag?.includes(sku), `${sku}: honest photo ALT`);
    assert(tag.includes('width="') && tag.includes('height="'));
    assert(tag.includes('loading="eager"'));
    assert.deepEqual(
      fs.readFileSync(`dist/public${image}`),
      fs.readFileSync(`client/public${image}`),
      `${sku}: original photo bytes are preserved`
    );
  }
});

test("other brand heroes retain their existing case, while breadcrumbs expose the current page", () => {
  for (const brand of brandCatalogs) {
    const path = `dist/public${brandCatalogPath(brand)}index.html`;
    if (!fs.existsSync(path)) continue;
    const html = clean(fs.readFileSync(path, "utf8"));
    const breadcrumbs = html.match(/<nav[^>]*aria-label="Хлебные крошки"[\s\S]*?<\/nav>/)?.[0];
    assert(breadcrumbs, brand.slug);
    assert(breadcrumbs.includes(`<span aria-current="page">${brand.name}</span>`));
    assert.equal((breadcrumbs.match(/aria-hidden="true"/g) || []).length, 2);
    if (brand.slug === "dana-spicer") continue;
    assert(!html.includes('data-aca-landing-visual="dana-assortment"'), brand.slug);
    assert(html.includes('class="aca-landing-visual__case"'), brand.slug);
  }
});

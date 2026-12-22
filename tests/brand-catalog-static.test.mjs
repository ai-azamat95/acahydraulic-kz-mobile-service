import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {
  brandCatalogs,
  brandCatalogPath,
  brandProductHref,
  selectBrandProducts,
} from "../shared/brand-catalog.mjs";

const root = "dist/public";
const manifest = JSON.parse(
  fs.readFileSync(`${root}/catalog-data/brand-indexes/manifest.json`, "utf8")
);
const sitemap = fs.readFileSync(`${root}/sitemap-catalog-landings.xml`, "utf8");
const read = route => fs.readFileSync(`${root}${route}index.html`, "utf8");

test("static brands use the small deferred bootstrap while product pages keep the ordinary app entry", () => {
  const runtime = JSON.parse(
    fs.readFileSync("dist/brand-runtime.json", "utf8")
  );
  assert.match(runtime.bootstrap, /^\/brand-app\/brand-boot-[A-Z0-9]+\.js$/);
  assert(
    runtime.css.includes(".aca-pagination"),
    "pagination CSS is included before client execution"
  );
  assert(
    fs.statSync(`${root}${runtime.bootstrap}`).size < 6000,
    "initial brand script stays small"
  );
  for (const brand of brandCatalogs) {
    const file = `${root}${brandCatalogPath(brand)}index.html`;
    if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, "utf8");
    if (!html.includes("data-brand-catalog=")) continue;
    assert(html.includes(`src="${runtime.bootstrap}"`), brand.slug);
    assert(
      html.includes(`<style data-brand-runtime-css>${runtime.css}</style>`),
      `${brand.slug}: complete client CSS is present in static HTML`
    );
    assert.doesNotMatch(
      html,
      /<script[^>]*type="module"[^>]*src="\/assets\/index-/
    );
    assert(
      html.includes('class="aca-brand-grid"'),
      "first page remains in initial HTML"
    );
  }
  assert(read("/parker/").includes(`src="${runtime.bootstrap}"`));
  assert.match(
    read("/catalog/pump-danfoss-83073386/"),
    /<script[^>]*type="module"[^>]*src="\/assets\/index-/
  );
  const meta = JSON.parse(
    fs.readFileSync("dist/brand-runtime-meta.json", "utf8")
  );
  assert(
    !Object.keys(meta.inputs).includes("client/src/App.tsx"),
    "brand entry must not pull in the full route tree"
  );
  assert(
    !Object.keys(meta.inputs).includes("client/src/lib/trpc.ts"),
    "static brand entry does not need a server API client"
  );
});

test("built brand indexes retain source reference searches and original static detail pages", () => {
  for (const [slug, sku, codes, href, image] of [
    [
      "dana-spicer",
      "10418544",
      ["10418544", "CL5472-300", "CL5472300", "4266328"],
      "/dana-spicer/10418544/",
      "/stock-images/10418544-pallet.webp",
    ],
    [
      "carraro",
      "441509",
      ["441509", "CA441509", "066287", "66287"],
      "/stock/441509/",
      "/stock-images/carraro-441509-4.webp",
    ],
  ]) {
    const brand = brandCatalogs.find(brand => brand.slug === slug);
    const products = JSON.parse(
      fs.readFileSync(`${root}${manifest[slug]}`, "utf8")
    ).products;
    for (const code of codes) {
      const found = selectBrandProducts(products, brand, `?q=${code}`);
      assert.equal(found.length, 1, `${slug}: ${code}`);
      assert.equal(found[0].sku, sku);
      assert.equal(brandProductHref(found[0]), href);
      assert.equal(found[0].imageUrl, image);
    }
    const html = read(href);
    assert(
      html.includes(`rel="canonical" href="https://acahydraulic.kz${href}"`)
    );
    assert(html.includes(image));
    for (const code of codes.filter(code => code !== "CL5472300"))
      assert(html.includes(code), `${href}: ${code}`);
    if (slug === "dana-spicer")
      assert(html.includes("совместимость проверим отдельно"));
  }
});

test("all populated brands share a crawlable single-H1 template with distinct metadata and exact destinations", () => {
  const titles = new Set();
  const descriptions = new Set();
  let populated = 0;
  for (const brand of brandCatalogs) {
    const products = JSON.parse(
      fs.readFileSync(`${root}${manifest[brand.slug]}`, "utf8")
    ).products;
    if (!products.length) {
      assert(
        !sitemap.includes(
          `<loc>https://acahydraulic.kz${brandCatalogPath(brand)}</loc>`
        )
      );
      continue;
    }
    populated++;
    const route = brandCatalogPath(brand);
    const html = read(route);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, route);
    assert.equal((html.match(/data-brand-catalog=/g) || []).length, 1, route);
    assert.equal(
      (html.match(/class="aca-brand-grid"/g) || []).length,
      1,
      route
    );
    assert.doesNotMatch(
      // Shared CSS may define navigation for other routes; this contract
      // checks that the obsolete blocks are absent from the actual markup.
      html.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ""),
      /data-brand-pump-showcase|data-brand-other-products|aca-section-nav/
    );
    assert(
      html.includes(`rel="canonical" href="https://acahydraulic.kz${route}"`),
      route
    );
    assert(
      sitemap.includes(`<loc>https://acahydraulic.kz${route}</loc>`),
      route
    );
    const title = html.match(/<title[^>]*>([^<]*)/)[1];
    const description = html.match(
      /<meta[^>]+name="description"[^>]+content="([^"]*)"/
    )[1];
    assert(!titles.has(title), title);
    titles.add(title);
    assert(!descriptions.has(description), description);
    descriptions.add(description);
    const seed = JSON.parse(
      html.match(
        new RegExp(
          `<script[^>]+id="aca-brand-seed-${brand.slug}"[^>]*>([^<]*)</script>`
        )
      )[1]
    );
    assert.equal(seed.total, products.length, route);
    assert.deepEqual(
      seed.products.map(p => p.id),
      products.slice(0, 10).map(p => p.id),
      route
    );
    assert.equal(seed.links.length, products.length, route);
    assert.equal(
      new Set(products.map(brandProductHref)).size,
      products.length,
      `${route}: duplicate canonical products`
    );
    for (const product of products) {
      const href = brandProductHref(product);
      assert(html.includes(`href="${href}"`), href);
      assert(
        fs.existsSync(`${root}${href}index.html`),
        `missing detail: ${href}`
      );
    }
    for (const type of ["CollectionPage", "ItemList", "BreadcrumbList"])
      assert(html.includes(`"@type":"${type}"`), `${route}: ${type}`);
  }
  assert.equal(populated, 27);
});

test("the approved real SKUs preserve their offers and existing canonical URLs", () => {
  const sources = {
    danfoss: ["83073386", "/catalog/pump-danfoss-83073386/"],
    "dana-spicer": ["198131-EXP", "/dana-spicer/198131-exp/"],
    carraro: ["441509", "/stock/441509/"],
  };
  for (const [slug, [sku, href]] of Object.entries(sources)) {
    const products = JSON.parse(
      fs.readFileSync(`${root}${manifest[slug]}`, "utf8")
    ).products;
    const product = products.find(p => p.sku === sku || p.mpn === sku);
    assert(product, sku);
    assert.equal(brandProductHref(product), href);
    if (slug === "danfoss") {
      assert.equal(product.minPriceKzt, 4489000);
      assert.equal(product.available, false);
    } else {
      assert.equal(product.minPriceKzt, null);
      assert.equal(product.maxPriceKzt, null);
      assert.equal(product.available, true);
    }
  }
  assert(
    !sitemap.includes("/catalog/brand/dana-spicer/"),
    "Dana has one existing canonical"
  );
  for (const slug of [
    "caterpillar",
    "komatsu",
    "hitachi",
    "hyundai",
    "wirtgen",
    "shantui",
    "liebherr",
    "volvo",
  ]) {
    const route = `/brands/${slug === "caterpillar" ? "cat" : slug}/`;
    const html = read(route);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, route);
    const products = JSON.parse(
      fs.readFileSync(`${root}${manifest[slug]}`, "utf8")
    ).products;
    assert.equal(
      html.includes(`data-brand-catalog="${slug}"`),
      products.length > 0,
      route
    );
    assert(
      html.includes(`rel="canonical" href="https://acahydraulic.kz${route}"`),
      route
    );
  }
});

test("the existing Parker overview keeps its canonical and eight authored family-guide links in the common template", () => {
  const html = read("/parker/");
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.equal((html.match(/data-brand-catalog="parker"/g) || []).length, 1);
  assert(
    html.includes('rel="canonical" href="https://acahydraulic.kz/parker/"')
  );
  assert(html.includes("Оборудование Parker Hannifin в Казахстане"));
  const legacy = fs.readFileSync("client/public/parker/index.html", "utf8");
  const guidePaths = [
    ...legacy.matchAll(/href="https:\/\/acahydraulic.kz(\/parker\/[^/]+\/)"/g),
  ].map(match => match[1]);
  assert.equal(guidePaths.length, 8);
  for (const route of guidePaths) {
    assert(html.includes(`href="${route}"`), route);
    assert(fs.existsSync(`${root}${route}index.html`), route);
  }
});

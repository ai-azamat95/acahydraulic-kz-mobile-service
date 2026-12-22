import fs from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";

// Uses an existing Playwright installation and browsers. Never installs them.
const pw = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.BRAND_QA_BASE || "http://127.0.0.1:4173";
const output = process.env.BRAND_QA_OUTPUT || "/tmp/aca-brand-template-review";
const before = process.argv.includes("--before");
await fs.mkdir(output, { recursive: true });
const samples = [
  ["danfoss", "/catalog/brand/danfoss/"],
  ["rexroth", "/catalog/brand/rexroth/"],
  ["dana-spicer", "/dana-spicer/"],
  ["carraro", "/catalog/brand/carraro/"],
  ["cummins", "/catalog/brand/cummins/"],
  ["jcb", "/catalog/brand/jcb/"],
  ["parker", "/parker/"],
];
const widths = [320, 360, 390, 430, 768, 1024, 1440];
const stockReferences = [
  [
    "dana-spicer",
    "/dana-spicer/",
    "10418544",
    ["10418544", "CL5472-300", "CL5472300", "4266328"],
    "/dana-spicer/10418544/",
    "/stock-images/10418544-pallet.webp",
  ],
  [
    "carraro",
    "/catalog/brand/carraro/",
    "441509",
    ["441509", "CA441509", "066287", "66287"],
    "/stock/441509/",
    "/stock-images/carraro-441509-4.webp",
  ],
];
const report = {
  base,
  before,
  checkedAt: new Date().toISOString(),
  layouts: [],
  interactions: [],
  snapshots: [],
  referenceSearches: [],
  genericSearches: [],
  staticStockPages: [],
  errors: [],
};
const setup = async context => {
  await context.addInitScript(() => {
    localStorage.setItem("aca_internal_traffic", "1");
    localStorage.setItem(
      "aca_cookie_consent_v1",
      JSON.stringify({
        version: 1,
        necessary: true,
        analytics: false,
        marketing: false,
        updatedAt: Date.now(),
      })
    );
    window.__qaCls = 0;
    try {
      new PerformanceObserver(list => {
        for (const entry of list.getEntries())
          if (!entry.hadRecentInput) window.__qaCls += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
    } catch {}
  });
  await context.route(
    /google-analytics|googletagmanager|mc\.yandex|analytics\.tiktok|business-api\.tiktok/,
    route => route.abort()
  );
};
const snapshot = page =>
  page.evaluate(() => ({
    h1: [...document.querySelectorAll("h1")].map(node => node.textContent),
    canonical: document
      .querySelector("link[rel=canonical]")
      ?.getAttribute("href"),
    cards: [...document.querySelectorAll("[data-brand-product]")].map(node => [
      node.getAttribute("data-brand-product"),
      node.querySelector("a")?.getAttribute("href"),
    ]),
    filters: [...document.querySelectorAll(".aca-brand-filters a")].map(
      node => [node.textContent, node.getAttribute("href")]
    ),
    related: [...document.querySelectorAll("[data-brand-related] a")].map(
      node => node.getAttribute("href")
    ),
    links: [...document.querySelectorAll("[data-brand-crawl]")].map(node =>
      node.getAttribute("href")
    ),
  }));

for (const engine of before ? ["chromium"] : ["chromium", "webkit"]) {
  const browser = await pw[engine].launch({ headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
      ...(engine === "webkit"
        ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 }
        : {}),
    });
    await setup(context);
    const page = await context.newPage();
    page.on("pageerror", error =>
      report.errors.push({ engine, url: page.url(), error: String(error) })
    );
    for (const [slug, route] of samples) {
      const url = before && slug === "carraro" ? "/catalog/?q=Carraro" : route;
      const response = await page.goto(`${base}${url}`, {
        waitUntil: "networkidle",
      });
      if (!before) await page.locator("[data-brand-product]").first().waitFor();
      for (const width of before ? [390, 1440] : widths) {
        await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(100);
        if (width === 390 || width === 1440) {
          for (const image of await page
            .locator(".aca-brand-grid img")
            .elementHandles()) {
            await image.scrollIntoViewIfNeeded().catch(() => {});
            await image
              .evaluate(img =>
                Promise.race([
                  img.decode().catch(() => {}),
                  new Promise(resolve => setTimeout(resolve, 3000)),
                ])
              )
              .catch(() => {});
          }
          await page.evaluate(() => scrollTo(0, 0));
        }
        const layout = await page.evaluate(() => {
          const grid = document.querySelector(".aca-brand-grid");
          const name = document.querySelector(
            '[data-brand-product="stock-10418544"] .aca-brand-card__name'
          );
          const nameLines = new Map();
          if (name?.firstChild) {
            const node = name.firstChild;
            for (let i = 0; i < node.length; i++) {
              if (node.textContent[i] === "\u00ad") continue;
              const range = new Range();
              range.setStart(node, i);
              range.setEnd(node, i + 1);
              const rect = [...range.getClientRects()]
                .filter(rect => rect.width > 0)
                .at(-1);
              if (rect) {
                const top = Math.round(rect.top);
                nameLines.set(
                  top,
                  (nameLines.get(top) || "") + node.textContent[i]
                );
              }
            }
          }
          return {
            viewport: innerWidth,
            width: document.documentElement.scrollWidth,
            columns: grid
              ? getComputedStyle(grid).gridTemplateColumns.split(" ").length
              : 0,
            h1: document.querySelectorAll("h1").length,
            headerContact: document
              .querySelector(".aca-brand-header__contact")
              ?.getAttribute("href"),
            cls: window.__qaCls || 0,
            torqueNameLines: [...nameLines.values()],
            clippedCodes: [
              ...document.querySelectorAll(
                ".aca-brand-card h3,.aca-brand-card__model"
              ),
            ]
              .filter(node => node.scrollWidth > node.clientWidth + 1)
              .map(node => node.textContent),
            smallActions: [
              ...document.querySelectorAll(
                ".aca-brand-card__action,.aca-brand-filters a,.aca-brand-controls button,.aca-pagination .aca-page-direction"
              ),
            ].filter(node => node.getBoundingClientRect().height < 43).length,
            unloadedImages: [
              ...document.querySelectorAll(".aca-brand-card img"),
            ]
              .filter(
                img =>
                  img.getBoundingClientRect().top < innerHeight &&
                  (!img.complete || !img.naturalWidth)
              )
              .map(img => img.src),
          };
        });
        report.layouts.push({
          engine,
          slug,
          status: response.status(),
          width,
          ...layout,
        });
        if (!before) {
          assert(
            layout.width <= width + 1,
            `${engine}/${slug}/${width}: horizontal overflow`
          );
          assert.equal(
            layout.columns,
            width < 355
              ? 2
              : width < 768
                ? 3
                : width < 1024
                  ? 4
                  : width < 1200
                    ? 5
                    : 6,
            `${engine}/${slug}/${width}: columns`
          );
          assert.equal(layout.h1, 1, `${slug}: H1`);
          assert(
            layout.headerContact?.includes("wa.me/77714177925"),
            `${slug}: header contact`
          );
          assert.deepEqual(
            layout.clippedCodes,
            [],
            `${slug}: clipped OEM/model`
          );
          assert.equal(layout.smallActions, 0, `${slug}: touch targets`);
          if (slug === "dana-spicer") {
            assert.equal(layout.torqueNameLines.join(""), "Гидротрансформатор");
            assert(
              layout.torqueNameLines.every(line => line.length > 1),
              `${engine}/${width}: orphan letter in torque-converter name`
            );
            if (width === 390)
              await page
                .locator('[data-brand-product="stock-10418544"]')
                .screenshot({
                  path: path.join(
                    output,
                    `after-alias-dana-card-${engine}-390.png`
                  ),
                });
            await page.evaluate(() => scrollTo(0, 0));
          }
        }
        if (width === 390 || width === 1440)
          await page.screenshot({
            path: path.join(
              output,
              `${before ? "before" : "after"}-${slug}-${engine}-${width}.png`
            ),
            fullPage: true,
          });
      }
      if (!before && engine === "chromium") {
        const jsSnapshot = await snapshot(page);
        const plain = await browser.newContext({ javaScriptEnabled: false });
        const staticPage = await plain.newPage();
        await staticPage.goto(`${base}${route}`, {
          waitUntil: "domcontentloaded",
        });
        const staticSnapshot = await snapshot(staticPage);
        assert.deepEqual(
          jsSnapshot,
          staticSnapshot,
          `${slug}: SSR and React differ`
        );
        report.snapshots.push({
          slug,
          matched: true,
          cards: jsSnapshot.cards.length,
          crawlableProducts: jsSnapshot.links.length,
          canonical: jsSnapshot.canonical,
        });
        await plain.close();
      }
    }
    if (!before) {
      for (const [slug, route, sku, codes, href, image] of stockReferences) {
        for (const width of [390, 1440]) {
          await page.setViewportSize({
            width,
            height: width < 768 ? 844 : 1000,
          });
          await page.goto(`${base}${route}?gclid=qa-local-only&utm_source=qa`, {
            waitUntil: "networkidle",
          });
          for (const code of codes) {
            await page.getByRole("searchbox").fill(code);
            await page
              .getByRole("button", { name: "Найти", exact: true })
              .click();
            await page.waitForFunction(
              ({ code, sku }) =>
                new URLSearchParams(location.search).get("q") === code &&
                document.querySelectorAll("[data-brand-product]").length ===
                  1 &&
                document.querySelector(`[data-brand-product="stock-${sku}"]`),
              { code, sku }
            );
            const card = page.locator(`[data-brand-product="stock-${sku}"]`);
            assert.equal(
              await card.locator("a").first().getAttribute("href"),
              href
            );
            assert.equal(await card.locator("img").getAttribute("src"), image);
            assert.equal(
              await page.locator("link[rel=canonical]").getAttribute("href"),
              `https://acahydraulic.kz${route}`
            );
            assert.equal(
              new URL(page.url()).searchParams.get("gclid"),
              "qa-local-only"
            );
            assert.equal(
              new URL(page.url()).searchParams.get("utm_source"),
              "qa"
            );
            report.referenceSearches.push({
              engine,
              width,
              slug,
              code,
              sku,
              href,
              image,
              count: 1,
            });
            if (code === "4266328" || code === "066287") {
              await card.locator("img").evaluate(img => img.decode());
              await page.evaluate(() => scrollTo(0, 0));
              await page.screenshot({
                path: path.join(
                  output,
                  `alias-${slug}-${code}-${engine}-${width}.png`
                ),
                fullPage: true,
              });
            }
          }
          await page
            .locator(`[data-brand-product="stock-${sku}"] a`)
            .first()
            .click();
          await page.waitForURL(`**${href}`);
          await page.waitForLoadState("domcontentloaded");
          assert.equal(
            await page.locator("link[rel=canonical]").getAttribute("href"),
            `https://acahydraulic.kz${href}`
          );
        }
        // The old general catalog is a separate search implementation. Record
        // its actual state rather than implying it changed with branded search.
        await page.setViewportSize({ width: 390, height: 844 });
        for (const code of codes) {
          await page.goto(`${base}/catalog/?q=${encodeURIComponent(code)}`, {
            waitUntil: "networkidle",
          });
          const results = page.locator(
            '#catalog-results[data-index-complete="true"]'
          );
          await results.waitFor();
          report.genericSearches.push({
            engine,
            code,
            href,
            count: Number(await results.getAttribute("data-result-count")),
            targetFound:
              (await results.locator(`a[href="${href}"]`).count()) > 0,
          });
        }
        const plain = await browser.newContext({ javaScriptEnabled: false });
        const staticPage = await plain.newPage();
        const response = await staticPage.goto(`${base}${href}`);
        assert.equal(response.status(), 200);
        assert.equal(
          await staticPage.locator("link[rel=canonical]").getAttribute("href"),
          `https://acahydraulic.kz${href}`
        );
        assert((await staticPage.locator(`img[src="${image}"]`).count()) > 0);
        const text = await staticPage.locator("body").textContent();
        for (const code of codes.filter(code => code !== "CL5472300"))
          assert(text.includes(code), `${href}: source reference ${code}`);
        if (sku === "10418544")
          assert(text.includes("совместимость проверим отдельно"));
        report.staticStockPages.push({
          engine,
          href,
          status: response.status(),
          canonical: true,
          sourceReferences: true,
          image: true,
          javaScript: false,
        });
        await plain.close();
      }
      for (const [slug, route, code, href] of [
        [
          "danfoss",
          "/catalog/brand/danfoss/",
          "83073386",
          "/catalog/pump-danfoss-83073386/",
        ],
        [
          "dana-spicer",
          "/dana-spicer/",
          "198131-EXP",
          "/dana-spicer/198131-exp/",
        ],
        ["carraro", "/catalog/brand/carraro/", "441509", "/stock/441509/"],
        [
          "parker",
          "/parker/",
          "PV270R1L1T1NUPG",
          "/catalog/pump-parker-pv270r1l1t1nupg/",
        ],
      ]) {
        await page.goto(`${base}${route}?gclid=qa-local-only&utm_source=qa`, {
          waitUntil: "networkidle",
        });
        await page.getByRole("searchbox").fill(code);
        await page.getByRole("button", { name: "Найти", exact: true }).click();
        await page.waitForFunction(
          code => new URLSearchParams(location.search).get("q") === code,
          code
        );
        const card = page.locator("[data-brand-product]").first();
        await card.waitFor();
        assert.equal(
          await card.locator("a").first().getAttribute("href"),
          href,
          `${slug}: exact SKU destination`
        );
        assert(
          new URL(page.url()).searchParams.get("gclid") === "qa-local-only"
        );
        assert(new URL(page.url()).searchParams.get("utm_source") === "qa");
        assert.equal(
          await page.locator("link[rel=canonical]").getAttribute("href"),
          `https://acahydraulic.kz${route}`
        );
        assert(
          await context.request
            .get(`${base}${href}`)
            .then(response => response.ok()),
          `${href}: product page`
        );
        if (slug === "danfoss") {
          await card
            .getByRole("button", { name: `В корзину: ${code}` })
            .click();
          const cart = await page.evaluate(() =>
            JSON.parse(localStorage.getItem("aca-hydraulic-cart-v1"))
          );
          assert(JSON.stringify(cart).includes("83073386"), "cart item SKU");
          await page.getByRole("button", { name: /^Корзина:/ }).click();
          await page.getByRole("dialog").waitFor();
          assert(
            (await page.getByRole("dialog").textContent()).includes("83073386"),
            "cart drawer"
          );
          await page.keyboard.press("Escape");
        }
        // Inspect the real detail page; never open WhatsApp or submit a request.
        await card.locator("a").first().click();
        await page.waitForURL(`**${href}`);
        await page.waitForLoadState("networkidle");
        const contact = await page
          .locator('a[href*="wa.me/"]')
          .evaluateAll(nodes => nodes.map(node => node.getAttribute("href")));
        if (href.startsWith("/catalog/")) {
          // This existing detail CTA is a button. Capture its URL in the local
          // test browser; do not open an external service or send a message.
          await page.evaluate(() => {
            window.open = url => {
              window.__qaContactUrl = String(url);
              return null;
            };
          });
          await page
            .locator(".aca-pump-nameplate button")
            .or(
              page.getByRole("button", {
                name: "Отправить фото шильдика в WhatsApp",
                exact: true,
              })
            )
            .first()
            .click();
          contact.push(await page.evaluate(() => window.__qaContactUrl));
        }
        assert(
          contact.some(
            url =>
              url.includes("77714177925") &&
              decodeURIComponent(url).toLowerCase().includes(code.toLowerCase())
          ),
          `${slug}: SKU in WhatsApp`
        );
        report.interactions.push({
          engine,
          slug,
          code,
          href,
          search: true,
          params: true,
          canonical: true,
          detail: true,
          whatsappSku: true,
          cart: slug === "danfoss",
        });
      }
      await page.goto(
        `${base}/catalog/brand/danfoss/?gclid=qa-local-only&utm_source=qa`,
        { waitUntil: "networkidle" }
      );
      const firstIds = await page
        .locator("[data-brand-product]")
        .evaluateAll(nodes =>
          nodes.map(node => node.getAttribute("data-brand-product"))
        );
      await page.locator("[data-page-next]").click();
      await page.waitForFunction(
        () => new URLSearchParams(location.search).get("page") === "2"
      );
      const nextIds = await page
        .locator("[data-brand-product]")
        .evaluateAll(nodes =>
          nodes.map(node => node.getAttribute("data-brand-product"))
        );
      assert(
        nextIds.every(id => !firstIds.includes(id)),
        "pagination repeats products"
      );
      assert.equal(
        new URL(page.url()).searchParams.get("gclid"),
        "qa-local-only"
      );
      await page
        .locator(".aca-brand-filters a")
        .filter({ hasText: "Гидромоторы" })
        .click();
      assert.equal(new URL(page.url()).searchParams.get("page"), null);
      assert(
        (
          await page
            .locator("[data-brand-product]")
            .evaluateAll(nodes =>
              nodes.map(node => node.getAttribute("data-product-kind"))
            )
        ).every(kind => kind === "motors")
      );
      await page.getByLabel("Сортировка").selectOption("price-asc");
      const prices = await page
        .locator(".aca-brand-card__price")
        .evaluateAll(nodes =>
          nodes.map(node => {
            const match = node.textContent.match(/\d[\d\s\u00a0\u202f]*/);
            return match ? Number(match[0].replace(/\D/g, "")) : Infinity;
          })
        );
      assert(
        prices.length > 1 &&
          prices.every(
            (price, index) => index === 0 || price >= prices[index - 1]
          ),
        "visible price order"
      );
      await page.getByRole("searchbox").fill("90M075NC0N8N0C6W00NNN0000E6");
      await page.getByRole("button", { name: "Найти", exact: true }).click();
      await page
        .locator('[data-brand-product="ACA-DANFOSS-90M075-90-420"]')
        .waitFor();
      await page.getByLabel("Сортировка").selectOption("price-asc");
      assert.equal(
        new URL(page.url()).searchParams.get("gclid"),
        "qa-local-only"
      );
      assert.equal(new URL(page.url()).searchParams.get("type"), "motors");
      report.interactions.push({
        engine,
        pagination: true,
        motorFilter: true,
        longModelSearch: true,
        sort: true,
        params: true,
      });
      await page.goto(`${base}/catalog/?gclid=qa-local-only&utm_source=qa`, {
        waitUntil: "networkidle",
      });
      const danaEntry = page.locator('.aca-makes a[href="/dana-spicer/"]');
      await danaEntry.waitFor();
      assert.equal(
        await page.locator('a[href^="/catalog/brand/dana-spicer"]').count(),
        0,
        "main catalog must use the Dana canonical"
      );
      await danaEntry.click();
      await page.waitForURL("**/dana-spicer/");
      await page.locator('[data-brand-catalog="dana-spicer"]').waitFor();
      await page.waitForFunction(
        () => document.documentElement.dataset.acaBrandReady === "true"
      );
      await page.waitForLoadState("networkidle");
      await page.goto(`${base}/catalog/`, { waitUntil: "networkidle" });
      await page
        .locator('.aca-makes a[href="/catalog/brand/carraro/"]')
        .click();
      await page.waitForURL("**/catalog/brand/carraro/");
      await page.locator('[data-brand-catalog="carraro"]').waitFor();
      await page.waitForFunction(
        () => document.documentElement.dataset.acaBrandReady === "true"
      );
      await page.waitForLoadState("networkidle");
      await page.locator("[data-brand-product]").first().waitFor();
      assert.equal(await page.locator("[data-brand-product]").count(), 5);
      report.interactions.push({
        engine,
        mainCatalogDana: true,
        mainCatalogCarraro: true,
        noDanaAlias: true,
      });
      await page.close();
      const videoPage = await context.newPage();
      await videoPage.emulateMedia({ reducedMotion: "no-preference" });
      await videoPage.addInitScript(() => {
        window.__qaVideoLoads = 0;
        document.addEventListener(
          "loadstart",
          event => {
            if (event.target.matches?.(".aca-landing-visual video"))
              window.__qaVideoLoads++;
          },
          true
        );
      });
      await videoPage.goto(`${base}/catalog/brand/danfoss/`, {
        waitUntil: "networkidle",
      });
      await videoPage
        .locator(".aca-landing-visual__case")
        .scrollIntoViewIfNeeded();
      await videoPage.waitForTimeout(700);
      const source = await videoPage
        .locator(".aca-landing-visual video")
        .getAttribute("src");
      for (let i = 0; i < 3; i++) {
        await videoPage.evaluate(() => scrollTo(0, document.body.scrollHeight));
        await videoPage
          .locator(".aca-landing-visual__case")
          .scrollIntoViewIfNeeded();
        await videoPage.waitForTimeout(500);
      }
      assert.equal(
        await videoPage
          .locator(".aca-landing-visual video")
          .getAttribute("src"),
        source
      );
      const loads = await videoPage.evaluate(() => window.__qaVideoLoads);
      assert(loads <= 1, `video loaded ${loads} times`);
      report.interactions.push({
        engine,
        videoSourceStable: true,
        videoLoadStarts: loads,
      });
    }
    await context.close();
  } catch (error) {
    report.errors.push({ engine, error: String(error), stack: error.stack });
    throw error;
  } finally {
    await browser.close();
    await fs.writeFile(
      path.join(output, before ? "before.json" : "browser-results.json"),
      JSON.stringify(report, null, 2)
    );
  }
}
assert.equal(report.errors.length, 0, "browser runtime errors");
console.log(
  JSON.stringify({
    output,
    layouts: report.layouts.length,
    interactions: report.interactions.length,
    staticReactMatches: report.snapshots.length,
    referenceSearches: report.referenceSearches.length,
    genericSearches: report.genericSearches.length,
    staticStockPages: report.staticStockPages.length,
    errors: report.errors.length,
  })
);

import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
const pw = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.BRAND_QA_BASE || "http://127.0.0.1:4173";
const output = process.env.BRAND_QA_OUTPUT || "/tmp/aca-brand-template-review";
await fs.mkdir(output, { recursive: true });
const results = [];
const errors = [];
const waitReady = page =>
  page.waitForFunction(
    () => document.documentElement.dataset.acaBrandReady === "true"
  );
for (const engine of ["chromium", "webkit"]) {
  const browser = await pw[engine].launch({ headless: true });
  try {
    const run = async (name, callback) => {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        reducedMotion: "reduce",
      });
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
        const observer = new MutationObserver(() => {
          const hero = document.querySelector(".aca-landing-visual__photo");
          if (hero) {
            window.__firstBrandHero = hero;
            observer.disconnect();
          }
        });
        observer.observe(document, { childList: true, subtree: true });
      });
      await context.route(
        /google-analytics|googletagmanager|mc\.yandex|analytics\.tiktok/,
        route => route.abort()
      );
      // An uncached, delayed client proves that static controls preserve input
      // and actions while the optional runtime is still on its way.
      await context.route("**/brand-app/brand-client-*.js", async route => {
        await new Promise(resolve => setTimeout(resolve, 1200));
        await route.continue();
      });
      const page = await context.newPage();
      page.on("pageerror", error =>
        errors.push({ engine, name, error: String(error) })
      );
      page.on("console", message => {
        if (
          message.type() === "error" &&
          /hydration|hydrated|Minified React error|Uncaught/i.test(
            message.text()
          )
        )
          errors.push({ engine, name, error: message.text() });
      });
      try {
        await callback(page);
        results.push({ engine, name, passed: true });
      } finally {
        await context.close();
      }
    };
    await run(
      "typing survives lazy hydration and normal product navigation",
      async page => {
        await page.goto(`${base}/parker/?gclid=qa-startup&utm_source=qa`, {
          waitUntil: "domcontentloaded",
        });
        assert.equal(await page.locator("[data-brand-product]").count(), 10);
        await page.getByRole("searchbox").fill("PV270R1L1T1NUPG");
        await waitReady(page);
        assert.equal(
          await page.getByRole("searchbox").inputValue(),
          "PV270R1L1T1NUPG"
        );
        assert(
          await page.evaluate(
            () =>
              window.__firstBrandHero ===
              document.querySelector(".aca-landing-visual__photo")
          )
        );
        await page.getByRole("button", { name: "Найти", exact: true }).click();
        await page.waitForFunction(
          () =>
            new URLSearchParams(location.search).get("q") ===
              "PV270R1L1T1NUPG" &&
            document.querySelectorAll("[data-brand-product]").length === 1
        );
        assert.equal(
          new URL(page.url()).searchParams.get("gclid"),
          "qa-startup"
        );
        await page.locator("[data-brand-product] a").first().click();
        await page.waitForURL("**/catalog/pump-parker-pv270r1l1t1nupg/");
        assert.equal(
          await page.locator("link[rel=canonical]").getAttribute("href"),
          "https://acahydraulic.kz/catalog/pump-parker-pv270r1l1t1nupg/"
        );
      }
    );
    await run("submit before runtime arrives", async page => {
      await page.goto(
        `${base}/catalog/brand/danfoss/?gclid=qa-startup&utm_source=qa`,
        { waitUntil: "domcontentloaded" }
      );
      await page.getByRole("searchbox").fill("83073386");
      await page.getByRole("button", { name: "Найти", exact: true }).click();
      await page.waitForFunction(
        () =>
          new URLSearchParams(location.search).get("q") === "83073386" &&
          document.querySelectorAll("[data-brand-product]").length === 1
      );
      assert.equal(new URL(page.url()).searchParams.get("gclid"), "qa-startup");
      assert.equal(
        await page
          .locator("[data-brand-product] a")
          .first()
          .getAttribute("href"),
        "/catalog/pump-danfoss-83073386/"
      );
    });
    await run(
      "early cart actions, stored cart and full cart page",
      async page => {
        await page.goto(`${base}/catalog/brand/danfoss/`, {
          waitUntil: "domcontentloaded",
        });
        await page
          .getByRole("button", { name: "В корзину: 83073386", exact: true })
          .click();
        await page.getByRole("button", { name: /^Корзина:/ }).click();
        await page.getByRole("dialog").waitFor();
        const items = await page.evaluate(
          () => JSON.parse(localStorage.getItem("aca-hydraulic-cart-v1")).items
        );
        assert.equal(items.length, 1);
        assert.equal(items[0].quantity, 1);
        assert(JSON.stringify(items).includes("83073386"));
        await page.reload({ waitUntil: "domcontentloaded" });
        await waitReady(page);
        const restored = await page.evaluate(
          () => JSON.parse(localStorage.getItem("aca-hydraulic-cart-v1")).items
        );
        assert.deepEqual(restored, items);
        await page.getByRole("button", { name: /^Корзина: 1/ }).click();
        await page
          .getByRole("link", { name: "Открыть корзину", exact: true })
          .click();
        await page.waitForURL(/\/cart\/?$/);
        await page.waitForFunction(() =>
          document.body.textContent.includes("83073386")
        );
      }
    );
    await run("early filter keeps advertising parameters", async page => {
      await page.goto(
        `${base}/catalog/brand/danfoss/?gclid=qa-startup&utm_source=qa`,
        { waitUntil: "domcontentloaded" }
      );
      await page
        .locator(".aca-brand-filters a")
        .filter({ hasText: "Гидромоторы" })
        .click();
      await page.waitForFunction(
        () =>
          new URLSearchParams(location.search).get("type") === "motors" &&
          document.querySelectorAll("[data-brand-product]").length > 0 &&
          [...document.querySelectorAll("[data-brand-product]")].every(
            node => node.dataset.productKind === "motors"
          )
      );
      assert.equal(new URL(page.url()).searchParams.get("gclid"), "qa-startup");
      assert.equal(new URL(page.url()).searchParams.get("utm_source"), "qa");
    });
    await run("early sorting", async page => {
      await page.goto(`${base}/catalog/brand/danfoss/`, {
        waitUntil: "domcontentloaded",
      });
      await page.getByLabel("Сортировка").selectOption("price-asc");
      await page.waitForFunction(
        () =>
          new URLSearchParams(location.search).get("sort") === "price-asc" &&
          document.querySelectorAll("[data-brand-product]").length > 1
      );
      const prices = await page
        .locator(".aca-brand-card__price")
        .evaluateAll(nodes =>
          nodes.map(node => {
            const match = node.textContent.match(/\d[\d\s\u00a0\u202f]*/);
            return match ? Number(match[0].replace(/\D/g, "")) : Infinity;
          })
        );
      assert(
        prices.every((value, index) => !index || value >= prices[index - 1])
      );
    });
    await run("direct reference URL", async page => {
      await page.goto(`${base}/dana-spicer/?q=4266328&gclid=qa-startup`, {
        waitUntil: "domcontentloaded",
      });
      await page.waitForFunction(
        () => document.querySelectorAll("[data-brand-product]").length === 1
      );
      assert.equal(
        await page
          .locator("[data-brand-product] a")
          .first()
          .getAttribute("href"),
        "/dana-spicer/10418544/"
      );
      assert.equal(await page.getByRole("searchbox").inputValue(), "4266328");
      assert.equal(
        await page.locator("link[rel=canonical]").getAttribute("href"),
        "https://acahydraulic.kz/dana-spicer/"
      );
    });
  } finally {
    await browser.close();
    await fs.writeFile(
      path.join(output, "brand-startup-results.json"),
      JSON.stringify(
        { base, checkedAt: new Date().toISOString(), results, errors },
        null,
        2
      )
    );
  }
}
assert.deepEqual(errors, []);
console.log(JSON.stringify({ cases: results.length, errors: errors.length }));

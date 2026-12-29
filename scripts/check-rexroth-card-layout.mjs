import assert from 'node:assert/strict';

// Match the owner's mobile screenshot, including mixed owner/supplier images.
export async function checkRexrothCardLayout(browser, origin, engineName) {
  const context = await browser.newContext({ viewport: { width: 390, height: 900 }, locale: 'ru-RU', reducedMotion: 'reduce' });
  await context.addInitScript(() => {
    localStorage.setItem('aca_internal_traffic', '1');
    localStorage.setItem('aca_cookie_consent_v1', JSON.stringify({ version: 1, necessary: true, analytics: false, marketing: false, updatedAt: Date.now() }));
  });
  await context.route('**/*', route => route.request().url().startsWith(origin) ? route.continue() : route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const route = origin + '/catalog/brand/rexroth/';
  const ready = async () => {
    await page.locator('[data-brand-catalog="rexroth"] .aca-brand-card').first().waitFor();
    await page.waitForFunction(() => document.documentElement.dataset.acaBrandReady === 'true');
    await page.evaluate(() => document.fonts.ready);
  };
  const geometry = async width => {
    await page.setViewportSize({ width, height: 900 });
    const layout = await page.locator('[data-brand-catalog="rexroth"] .aca-brand-card').evaluateAll(cards => cards.map(card => {
      const box = sel => card.querySelector(sel).getBoundingClientRect();
      const a = card.getBoundingClientRect();
      const m = box('.aca-brand-card__media');
      const cta = box('.aca-brand-card__action');
      const title = box('h3');
      const style = getComputedStyle(card);
      return { id: card.getAttribute('data-brand-product'), width: a.width, height: a.height, photoW: m.width, photoH: m.height, titleY: title.y - a.y, ctaY: cta.y - a.y, ctaH: cta.height, radius: style.borderRadius, border: style.borderTopWidth, clipped: [...card.querySelectorAll('h3,.aca-brand-card__model')].some(n => n.scrollWidth > n.clientWidth + 1) };
    }));
    assert(layout.length > 0, `Rexroth at ${width}: cards present`);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `horizontal overflow at ${width}`);
    const first = layout[0];
    for (const item of layout) {
      for (const key of ['width', 'height', 'photoW', 'photoH', 'titleY', 'ctaY']) assert(Math.abs(item[key] - first[key]) <= 1.5, `Rexroth ${engineName}/${width} ${item.id}: ${key} mismatch ${item[key]} vs ${first[key]}`);
      assert(Math.abs(item.photoW / item.photoH - 0.8) < 0.02, 'Rexroth media is 4:5');
      assert.equal(item.radius, '7px');
      assert.equal(item.border, '1px');
      assert(item.ctaH >= 43, 'touch target');
      assert(!item.clipped, 'model or article must wrap, not clip');
    }
    return { width, cards: layout.length, uniform: true, photo: [first.photoW, first.photoH], card: [first.width, first.height] };
  };
  try {
    const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200);
    await ready();
    const layouts = [];
    for (const width of [320, 360, 390, 430, 768, 1024, 1440]) layouts.push(await geometry(width));
    const first = page.locator('[data-brand-product="8705188397218"]');
    // On the landing/search the real photo must stay the same source, but the label and padded presentation should be gone.
    await page.goto(route + '?q=R901147102', { waitUntil: 'domcontentloaded' });
    await ready();
    await first.waitFor();
    assert.equal(await first.locator('.aca-brand-card__media small').count(), 0);
    assert.equal(await first.locator('img').getAttribute('src'), '/catalog-assets/rexroth-r901147102-pgh4-032/01-main.webp');
    await first.locator('img').scrollIntoViewIfNeeded();
    await page.waitForFunction(image => image.complete && image.naturalWidth > 0, await first.locator('img').elementHandle());
    assert.equal(await first.locator('img').evaluate(img => getComputedStyle(img).objectFit), 'cover');
    assert.match(await first.locator('.aca-brand-card__price').textContent(), /Цена по запросу/);
    assert.match(await first.locator('.aca-brand-card__status').textContent(), /В наличии/);
    assert.match(await first.locator('a').first().getAttribute('href'), /r901147102/);
    await geometry(390);
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await ready();
    const illustration = page.locator('[data-brand-product="ACA-PUMP-1777"] .aca-brand-card__media');
    await illustration.waitFor();
    assert.equal(await illustration.getAttribute('data-image-kind'), 'illustration');
    assert.match(await illustration.locator('small').textContent(), /Иллюстрация серии/);
    assert.deepEqual(errors, [], `${engineName} Rexroth browser errors`);
    return { rexrothCardLayout: 'pass', layouts, realPhotoLabel: 'removed from tile only', illustrationLabel: 'retained' };
  } finally { await context.close(); }
}

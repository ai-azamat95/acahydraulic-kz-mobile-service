import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');

const base = new URL(process.env.PREVIEW_URL || 'http://127.0.0.1:5175/').origin;
const browser = await chromium.launch();
const within = (a, b) => a && b && a.x < b.x+b.width && a.x+a.width > b.x && a.y < b.y+b.height && a.y+a.height > b.y;
const videoSelector = '.home-case-carousel video';
const report = [];

async function createPage(width, height, options = {}) {
  const context = await browser.newContext({ viewport: { width, height }, locale: 'ru-RU', ...options });
  await context.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  return { page, context, card: page.locator('.home-case-carousel'), errors };
}

async function playing(page, name) {
  await page.waitForFunction(({ videoSelector, name }) => {
    const video = document.querySelector(videoSelector);
    return video && !video.paused && video.currentTime > 0.12 && video.currentSrc.endsWith('/' + name + '.mp4');
  }, { videoSelector, name }, { timeout: 10000 });
}

async function checkGeometry(page, card) {
  const layout = await page.evaluate(() => {
    const rectangles = selector => [...document.querySelectorAll(selector)].flatMap(element => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return [...range.getClientRects()].map(({ x, y, width, height }) => ({ x, y, width, height }));
    });
    const snapshot = () => [...document.querySelectorAll('.home-hero .home-copy, .home-stats, .home-hero-actions, .home-hero-actions > *')]
      .map(element => element.getBoundingClientRect().toJSON());
    const withCarousel = snapshot();
    const slot = document.querySelector('.home-case-carousel-slot');
    slot.style.display = 'none';
    const withoutCarousel = snapshot();
    slot.style.removeProperty('display');
    return {
      withCarousel,
      withoutCarousel,
      viewport: { width: innerWidth, height: innerHeight },
      scroll: scrollY,
      documentWidth: document.documentElement.scrollWidth,
      text: rectangles('.home-hero .home-copy p, .home-hero h1, .home-hero .home-stats dd, .home-hero .home-stats strong, .home-hero-actions > p, .home-hero-actions > a, .home-hero-actions > button'),
      metrics: [...document.querySelectorAll('.home-hero .home-stats > div')].map(element => element.getBoundingClientRect().toJSON()),
    };
  });
  const box = await card.boundingBox();
  assert(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= layout.viewport.width &&
    box.y + box.height <= layout.viewport.height, JSON.stringify({ view: layout.viewport, box }));
  assert.equal(layout.scroll, 0);
  assert.equal(layout.documentWidth, layout.viewport.width);
  if (layout.viewport.width >= 768) {
    assert.deepEqual(layout.withCarousel, layout.withoutCarousel, 'Desktop carousel shifted existing hero, CTA or KPIs');
    assert.match(await card.locator('video').getAttribute('src'), /\/home-case-carousel\/cat\.mp4$/);
  } else {
    assert.equal(layout.metrics.length, 4);
    assert(layout.metrics.every(stat => stat.right <= box.x && stat.y >= 0 && stat.bottom <= layout.viewport.height));
    assert.equal(await card.locator('.home-case-carousel-caption p').isVisible(), false);
    assert.equal(await card.evaluate(el => getComputedStyle(el).borderWidth), '0px');
    await checkFullFrame(card);
  }
  const targets = [];
  for (const control of await card.locator('button, a').all()) {
    const size = await control.boundingBox();
    assert(size.width >= 44 && size.height >= 44);
    assert(targets.every(target => !within(size, target)), 'Carousel touch targets overlap');
    targets.push(size);
  }
  const visibleParts = layout.viewport.width >= 768 ? [box] : [
    await card.locator('video').boundingBox(),
    ...targets,
  ];
  for (const rect of layout.text) {
    assert(visibleParts.every(part => !within(part, rect)), 'Carousel covers text or an action');
  }
  for (const selector of ['.sticky-home', '[aria-label="Открыть настройки cookie"]']) {
    const protectedBox = await page.locator(selector).boundingBox();
    assert(visibleParts.every(part => !within(part, protectedBox)), `Carousel covers ${selector}`);
  }
}

async function checkFullFrame(card) {
  const video = card.locator('video');
  assert.match(await video.getAttribute('src'), /\/home-case-carousel\/mobile\/(cat|sany|xcmg)\.mp4$/);
  assert.match(await video.getAttribute('poster'), /\/home-case-carousel\/mobile\/(cat|sany|xcmg)\.webp$/);
  const frame = await video.boundingBox();
  const rendering = await video.evaluate(async media => {
    const style = getComputedStyle(media);
    const poster = new Image();
    poster.src = media.poster;
    await poster.decode();
    return {
      videoRatio: media.videoWidth / media.videoHeight,
      posterRatio: poster.naturalWidth / poster.naturalHeight,
      fit: style.objectFit,
      background: style.backgroundColor,
    };
  });
  assert.equal(rendering.videoRatio, 9 / 16);
  assert.equal(rendering.posterRatio, rendering.videoRatio);
  assert(Math.abs(frame.width / frame.height - rendering.videoRatio) < .002, 'Video container differs from source aspect');
  assert.equal(rendering.fit, 'contain');
  assert.equal(rendering.background, 'rgba(0, 0, 0, 0)');
  for (const control of await card.locator('button, a').all()) {
    assert(!within(frame, await control.boundingBox()), 'A carousel control covers the frame');
  }
}

try {
  {
    const { page, context, card, errors } = await createPage(390, 844);
    const clips = [];
    page.on('request', r => {
      if (/\/home-case-carousel\/.+\.mp4$/.test(r.url())) clips.push(r.url().split('/').at(-1));
    });
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await playing(page, 'cat');
    assert.equal(await card.isVisible(), false);
    assert.equal(await card.locator('video').evaluate(v => v.muted && v.playsInline), true);
    await page.waitForFunction(selector => document.querySelector(selector).ended, videoSelector);
    assert.deepEqual([...new Set(clips)], ['cat.mp4']);
    await page.getByRole('button', { name: 'Только обязательные', exact: true }).click();
    await playing(page, 'cat');
    assert.equal(await page.evaluate(() => scrollY), 0);
    await checkGeometry(page, card);
    assert.equal(await page.locator('.home-hero-actions a[href^="tel:"]').getAttribute('href'), 'tel:+77714177925');
    assert.match(await page.locator('.sticky-home a[href^="https://wa.me/"]').getAttribute('href'), /^https:\/\/wa\.me\/77714177925/);
    const data = await card.locator('video').evaluate(v => ({ paused: v.paused, preload: v.preload, sources: document.querySelectorAll('.home-case-carousel video').length }));
    assert.deepEqual(data, { paused: false, preload: 'none', sources: 1 });
    assert.match(await card.getByRole('link', { name: 'Смотреть кейс' }).getAttribute('href'), /cat-325c-glokhnet/);
    await playing(page, 'sany');
    await checkFullFrame(card);
    assert.match(await card.getByRole('link', { name: 'Смотреть кейс' }).getAttribute('href'), /sany-sy365h-zamena/);
    await playing(page, 'xcmg');
    await checkFullFrame(card);
    assert.match(await card.getByRole('link', { name: 'Смотреть кейс' }).getAttribute('href'), /xcmg-xz320e/);
    await playing(page, 'cat');
    assert.deepEqual([...new Set(clips)], ['cat.mp4', 'sany.mp4', 'xcmg.mp4']);
    await card.getByRole('button', { name: 'Пауза' }).click();
    assert.equal(await card.locator('video').evaluate(v => v.paused), true);
    await card.getByRole('button', { name: 'Воспроизвести' }).click();
    await playing(page, 'cat');
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
      return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    assert.equal(await card.locator('video').evaluate(v => v.paused), true);
    await page.evaluate(() => {
      Reflect.deleteProperty(document, 'hidden');
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await playing(page, 'cat');
    await page.getByRole('button', { name: 'Описать поломку', exact: true }).click();
    await page.getByRole('dialog').waitFor();
    assert.equal(await card.isVisible(), false);
    await page.waitForFunction(selector => document.querySelector(selector).paused, videoSelector);
    await page.keyboard.press('Escape');
    await card.waitFor();
    await playing(page, 'cat');
    const close = card.getByRole('button', { name: 'Закрыть', exact: true });
    const caseLink = card.getByRole('link', { name: 'Смотреть кейс', exact: true });
    await close.focus();
    await page.keyboard.press('Tab');
    const playback = card.getByRole('button', { name: 'Пауза', exact: true });
    assert(await playback.evaluate(button => button.matches(':focus-visible') &&
      parseFloat(getComputedStyle(button).outlineWidth) >= 2));
    await page.keyboard.press('Tab');
    assert(await caseLink.evaluate(link => link.matches(':focus-visible')));
    assert(await card.locator('video').evaluate(v => v.paused));
    await close.click();
    assert.equal(await page.locator(videoSelector).count(), 0);
    await page.reload();
    await page.locator('.home-hero').waitFor();
    assert.equal(await page.locator(videoSelector).count(), 0);
    assert.deepEqual(errors, []);
    report.push('390: autoplay before consent, CAT remains first after consent, CAT → SANY → XCMG → CAT, one video, valid case links, pause, visibility event, modal priority, close persists');
    await context.close();
  }
  {
    const { page, context, card, errors } = await createPage(1440, 900, { reducedMotion: 'reduce' });
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Только обязательные', exact: true }).click();
    assert.equal(await card.locator('video').evaluate(v => v.paused && v.currentTime === 0), true);
    assert.equal(within(await card.boundingBox(), await page.locator('.home-hero-actions').boundingBox()), false);
    await card.getByRole('button', { name: 'Воспроизвести' }).click();
    await playing(page, 'cat');
    await card.getByRole('link', { name: 'Смотреть кейс' }).click();
    await page.waitForURL('**/cases/cat-325c-glokhnet-pod-nagruzkoy/');
    await page.locator(videoSelector).waitFor({ state: 'detached' });
    assert.deepEqual(errors, []);
    report.push('1440: reduced motion starts paused, manual playback, CAT case navigation');
    await context.close();
  }
  {
    const { page, context, card } = await createPage(390, 844);
    await context.addInitScript(() => {
      const original = HTMLMediaElement.prototype.play;
      let playPressed = false;
      document.addEventListener('click', event => {
        if (event.target.closest('.home-case-carousel button[aria-label="Воспроизвести"]')) playPressed = true;
      }, true);
      HTMLMediaElement.prototype.play = function () {
        return playPressed ? original.call(this) : Promise.reject(new DOMException('Blocked by test', 'NotAllowedError'));
      };
    });
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Только обязательные', exact: true }).click();
    const play = card.getByRole('button', { name: 'Воспроизвести' });
    await play.waitFor();
    const poster = await card.locator('video').getAttribute('poster');
    assert.match(poster, /cat\.webp$/);
    assert.equal((await context.request.get(base + poster)).status(), 200);
    await play.click();
    await playing(page, 'cat');
    report.push('blocked autoplay: CAT poster and play button, manual start');
    await context.close();
  }
  for (const [width, height] of [[320, 568], [360, 640], [390, 664], [430, 932], [768, 660], [1024, 768], [1440, 900]]) {
    const { page, context, card, errors } = await createPage(width, height);
    await context.addInitScript(() => {
      localStorage.setItem('aca_cookie_consent_v1', JSON.stringify({
        version: 1, necessary: true, analytics: true, marketing: true, updatedAt: Date.now(),
      }));
      window.dataLayer = [];
      window.gtag = (...args) => window.dataLayer.push(args);
    });
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.fonts.ready);
    await playing(page, 'cat');
    await checkGeometry(page, card);
    if (width === 1440) {
      await playing(page, 'sany');
      await playing(page, 'xcmg');
      await playing(page, 'cat');
      const result = await page.evaluate(() => ({
        analytics: window.__ACA_COOKIE_CONSENT__?.analytics,
        marketing: window.__ACA_COOKIE_CONSENT__?.marketing,
        events: window.dataLayer.map(args => Array.from(args)),
      }));
      assert.equal(result.analytics, true);
      assert.equal(result.marketing, true);
      assert(!result.events.some(args => args[0] === 'event' && args[1] === 'case_video_play'));
      report.push('Autoplay cycle with analytics and marketing consent: no case_video_play');
    }
    assert.deepEqual(errors, []);
    report.push(`${width}×${height}: carousel and contact controls do not cover existing hero text`);
    await context.close();
  }
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}

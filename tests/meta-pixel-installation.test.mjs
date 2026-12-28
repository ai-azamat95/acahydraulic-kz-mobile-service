import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

test('the shared consent runtime is included in the head of the app and standalone stock pages', () => {
  const parker = ['components', 'control', 'coolers', 'electric', 'filters', 'motors', 'p1-pd', 'truck'];
  for (const path of ['client/index.html', 'scripts/build-stock.mjs', ...parker.map(page => `client/public/parker/${page}/index.html`)]) {
    const source = fs.readFileSync(path, 'utf8');
    const head = source.match(/<head>[\s\S]*?<\/head>/)?.[0];
    assert.ok(head, `${path}: head exists`);
    assert.equal((head.match(/<script src="\/analytics-gate\.js"><\/script>/g) || []).length, 1);
    assert.doesNotMatch(source, /facebook\.com\/tr\?/, 'no unconditional no-script marketing beacon');
  }
});

test('all four cookie interfaces and the privacy policy disclose Meta Pixel', () => {
  const label = 'Google Ads, TikTok и Meta Pixel: оценка рекламных кампаний и конверсий.';
  assert.ok(fs.readFileSync('client/src/components/CookieConsent.tsx', 'utf8').includes(label));
  for (const language of ['en', 'kk', 'zh']) {
    const messages = JSON.parse(fs.readFileSync(`client/src/locales/${language}/main.json`, 'utf8'));
    assert.match(messages[label], /Meta Pixel/);
  }
  assert.match(fs.readFileSync('client/src/pages/Legal.tsx', 'utf8'), /TikTok Pixel и Meta Pixel/);
});

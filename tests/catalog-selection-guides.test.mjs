import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const guides = JSON.parse(fs.readFileSync('shared/catalog-selection-guides.json', 'utf8'));
const categories = JSON.parse(fs.readFileSync('shared/catalog-landings.json', 'utf8')).categories;
const services = JSON.parse(fs.readFileSync('shared/service-content.json', 'utf8'));
const readPage = route => fs.readFileSync(`dist/public${route}index.html`, 'utf8');

test('eight distinct hydraulic and engine selection guides have relevant local links', () => {
  assert.equal(Object.keys(guides).length, 8);
  assert.equal(new Set(Object.values(guides).map(guide => guide.heading)).size, 8);
  assert.equal(new Set(Object.values(guides).map(guide => guide.text)).size, 8);
  for (const [category, guide] of Object.entries(guides)) {
    assert.ok(categories.some(item => item.id === category), category);
    assert.ok(guide.text.length >= 250, category);
    assert.ok(guide.links.length >= 2, category);
    assert.equal(new Set(guide.links.map(link => link.href)).size, guide.links.length);
    for (const link of guide.links) {
      assert.match(link.href, /^\/(catalog(?:\/(?:category|brand))?|services|blog|cases)\/[a-z0-9-]+\/$/);
      assert.ok(link.label.length > 20, link.href);
    }
  }
});

test('selection content is visible before JavaScript, with resolvable links and one H1', () => {
  for (const [category, guide] of Object.entries(guides)) {
    const route = `/catalog/category/${category}/`;
    const html = readPage(route);
    assert.ok(html.includes('data-catalog-selection-guide'), route);
    assert.ok(html.includes(guide.heading), route);
    assert.ok(html.includes(guide.text), route);
    assert.ok(html.indexOf('data-catalog-selection-guide') < html.indexOf('<section data-catalog-product-list>'), route);
    assert.ok(html.includes('<summary>Проверка перед заказом и полезные ссылки</summary>'), route);
    assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, route);
    for (const link of guide.links) {
      assert.ok(html.includes(`href="${link.href}"`), link.href);
      assert.ok(html.includes(link.label), link.href);
      assert.ok(fs.existsSync(`dist/public${link.href}index.html`), link.href);
    }
  }
});

test('pump decision and quote guidance is structured and published without extra contact buttons', () => {
  const guide = guides['hydraulic-pumps'];
  assert.equal(guide.sections.length, 3);
  const html = readPage('/catalog/category/hydraulic-pumps/');
  for (const section of guide.sections) {
    assert.ok(html.includes(`<h3>${section.title}</h3>`));
    assert.ok(html.includes(section.text));
  }
  const text = guide.sections.map(section => section.text).join(' ');
  for (const phrase of ['дефектовки', 'полный индекс', 'город', 'фото шильдика', 'КП', 'до оплаты']) assert.ok(text.includes(phrase), phrase);
  const ui = fs.readFileSync('client/src/pages/Catalog.tsx', 'utf8');
  assert.ok(ui.includes('selectionGuide.sections?.map'));
  const service = services['/services/hydraulic-pumps'];
  assert.ok(service.sections.some(section => section.title === 'Ремонт или замена: что сравнить после дефектовки'));
  assert.ok(service.sections.some(section => section.text.includes('Фото приложите в открывшемся чате WhatsApp')));
  const serviceHtml = readPage('/services/hydraulic-pumps/');
  for (const section of service.sections) assert.ok(serviceHtml.includes(section.text));
  assert.equal((serviceHtml.match(/id="service-request"/g) || []).length, 1);
});

test('service pages link back to appropriate parts rather than an unrelated catalogue', () => {
  for (const [route, targets] of [
    ['/services/hydraulic-pumps', ['hydraulic-pumps', 'pump-parts']],
    ['/services/hydraulic-motors', ['hydraulic-motors', 'final-drives']],
  ]) {
    const html = readPage(`${route}/`);
    for (const target of targets) {
      const href = `/catalog/category/${target}/`;
      assert.ok(services[route].related.some(link => link.href === href), href);
      assert.ok(html.includes(`href="${href}"`), href);
    }
  }
});

test('React uses the same selection data as the static catalogue pages', () => {
  const lib = fs.readFileSync('client/src/lib/catalogLandings.ts', 'utf8');
  const ui = fs.readFileSync('client/src/pages/Catalog.tsx', 'utf8');
  assert.ok(lib.includes('@shared/catalog-selection-guides.json'));
  assert.ok(ui.includes('categorySelectionGuide(categoryLanding?.id)'));
  for (const field of ['selectionGuide.heading', 'selectionGuide.text', 'selectionGuide.links.map']) {
    assert.ok(ui.includes(field), field);
  }
  const guide = ui.indexOf('data-catalog-selection-guide');
  const earlyPumpResults = ui.indexOf('{isPumpCategory && catalogResults}');
  const regularResults = ui.indexOf('{!isPumpCategory && catalogResults}');
  assert.ok(guide >= 0 && earlyPumpResults >= 0 && regularResults >= 0);
  assert.ok(earlyPumpResults < guide, 'the hydraulic pump category shows its results before the guide');
  assert.ok(guide < regularResults, 'other landings retain the guide before the results');
  assert.match(ui, /const isPumpCategory = categoryLanding\?\.id === "hydraulic-pumps" \|\| \(translatedRoot&&category==='hydraulic-pumps'\)/);
  assert.ok(ui.includes('isLandingPage && selectionGuide'));
});

test('commercial pump and motor metadata is distinct and honest about ordering', () => {
  const selected = categories.filter(item => ['hydraulic-pumps', 'piston-pumps', 'pump-parts', 'hydraulic-motors'].includes(item.id));
  assert.equal(selected.length, 4);
  assert.equal(new Set(selected.map(item => item.title)).size, 4);
  for (const item of selected) {
    const html = readPage(`/catalog/category/${item.id}/`);
    assert.ok(html.includes(item.title), item.id);
    assert.ok(html.includes(item.description), item.id);
    assert.match(item.description, /под заказ|срок — после/);
    assert.doesNotMatch(item.description, /в наличии|бесплатн|гарантия \d/i);
  }
});

test('selection guide uses dark text on a light surface independently of catalogue heading overrides', () => {
  const ui = fs.readFileSync('client/src/pages/Catalog.tsx', 'utf8');
  const guide = ui.match(/<section[^>]*\bdata-catalog-selection-guide\b[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(guide, 'selection guide markup must still be rendered');
  assert.ok(guide.includes('bg-white'));
  assert.ok(guide.includes('text-[#17242b]'));
  assert.ok(guide.includes('text-gray-700'));
  assert.ok(guide.includes('text-[#795809]'));
  assert.ok(!guide.includes('text-white'));
});

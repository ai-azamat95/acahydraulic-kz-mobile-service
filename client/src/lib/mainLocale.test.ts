import {afterEach,describe,it,expect} from 'vitest';
import {initializeMainLocale,bindMainLocale} from './mainLocale';
import {tr,mainHref,localizedHref,configureMainText} from './mainText';
import i18n from '@/i18n';

afterEach(()=>{bindMainLocale('ru');});
describe('main locales use the existing i18next namespace',()=>{
 it('loads one selected dictionary and keeps the underlying source and OEM values intact',async()=>{
  await initializeMainLocale('zh');
  expect(tr('Позвонить')).toBe('拨打电话');
  expect(i18n.getResource('zh','main','Позвонить',{keySeparator:false})).toBe('拨打电话');
  expect(tr('31N9-10010')).toBe('31N9-10010');
  expect(tr('ТОО «ACA ГИДРАВЛИК СЕРВИС» · БИН 240540017992')).toBe('ТОО «ACA ГИДРАВЛИК СЕРВИС» · БИН 240540017992');
  expect(tr('Смотреть кейс: {{0}}',{0:'CAT 325C'})).toBe('查看案例：CAT 325C');
  expect(mainHref('/catalog/?q=83073386&utm_source=google&utm_medium=cpc')).toBe('/zh/catalog/?q=83073386&utm_source=google&utm_medium=cpc');
 });
 it('keeps Russian standalone brand rendering independent of language resources',()=>{
  const restore=configureMainText('ru');
  expect(tr('Гидромоторы')).toBe('Гидромоторы');expect(tr(441509)).toBe(441509);
  expect(tr('{{0}}: {{1}} товаров',{0:'Корзина',1:2})).toBe('Корзина: 2 товаров');
  expect(tr('OEM {{0}}',{0:'{{1}}'})).toBe('OEM {{1}}');
  expect(mainHref('/stock/441509/')).toBe('/stock/441509/');restore();
 });
 it('translates only a known static message on the unchanged company WhatsApp number',async()=>{
  await initializeMainLocale('en');
  const href='https://wa.me/77714177925?text='+encodeURIComponent('Здравствуйте! Хочу оставить отзыв о работе вашей компании.');
  const result=new URL(localizedHref(href));
  expect(result.origin+result.pathname).toBe('https://wa.me/77714177925');
  expect(result.searchParams.get('text')).toBe('Hello! I would like to leave a review of your company\'s work.');
  const raw='https://wa.me/77714177925?text='+encodeURIComponent('SYNTHETIC 198131-EXP');
  expect(localizedHref(raw)).toBe(raw);
  const spaced='https://wa.me/77714177925?text='+encodeURIComponent('Здравствуйте! Посмотрел кейс CAT 325C. Нужна диагностика. Модель:  Город:  Симптомы: ');
  expect(new URL(localizedHref(spaced)).searchParams.get('text')).toContain('CAT 325C');
  expect(new URL(localizedHref(spaced)).searchParams.get('text')).not.toContain('Здравствуйте');
  expect(localizedHref('https://example.invalid/?text=Позвонить')).toBe('https://example.invalid/?text=Позвонить');
 });
});

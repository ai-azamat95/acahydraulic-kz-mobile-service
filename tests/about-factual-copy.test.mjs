import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {mainLocales,mainLocaleHref,mainLocaleAlternates} from '../shared/main-locales.mjs';

const src=fs.readFileSync(new URL('../client/src/pages/About.tsx',import.meta.url),'utf8');
const office='Дилерский центр и офис в Астане. Выезжаем на объекты по согласованию. Если агрегат нужно снять, заранее согласуем место ремонта, способ проверки и логистику.';
const copy=[
 'Дилерский центр и организация ремонта', office, 'Подбор запчастей', 'Согласование места ремонта', 'Согласование проверки агрегата',
 'ACA Hydraulic занимается диагностикой, ремонтом гидравлики и подбором запчастей для промышленной и дорожно-строительной техники. Дилерский центр и офис находятся в Астане; выезды по Казахстану согласуем с заказчиками.',
 'Выезжаем на объекты по Казахстану по согласованию. Возможность ремонта на месте определяем после диагностики; если агрегат нужно снять, заранее согласуем логистику.',
 'Насосы, гидромоторы, распределители и гидроцилиндры. Объём ремонта и способ проверки результата согласуем после диагностики.',
 'Согласуем выезд с учётом местонахождения техники и симптомов. После диагностики определяем, возможен ли ремонт на объекте.'
];
test('the About page uses one evidence-based process for all four languages',()=>{
 for(const key of copy)assert.ok(src.includes(`tr("${key}")`),key);
 assert.doesNotMatch(src,/currentMainLocale|foreignLanguage|Собственная мастерская|Стенды для испытаний насосов|Оборудование для хромирования|восстановлением заводских параметров|без транспортировки техники|Срочный выезд на объекты/);
 assert.match(src,/canonical="\/about"/);
 assert.match(src,/localizedHref\("\/contacts"\)/);
 assert.match(src,/href="tel:\+77714177925"/);
});
for(const locale of mainLocales.filter(l=>l!=='ru'))test(`${locale} includes translated About copy for every revised source key`,()=>{
 const data=JSON.parse(fs.readFileSync(new URL(`../client/src/locales/${locale}/main.json`,import.meta.url),'utf8'));
 for(const key of copy)assert(data[key]?.length && data[key]!==key,`${locale}: ${key}`);
 assert.equal(mainLocaleAlternates(mainLocaleHref('/about/',locale)).length,4);
});

import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';import vm from 'node:vm';
import content from '../shared/supplier-contact.json' with {type:'json'};
import {mainLocales,mainLocaleHref} from '../shared/main-locales.mjs';

test('supplier contact reuses the exact owner-approved WeChat identity and original QR',()=>{
  assert.equal(content.wechat.url,'https://u.wechat.com/MHoW2qMHUIvNjctKKCohFPU?s=0');
  assert.equal(content.wechat.id,'_717KZ01Astana');assert.equal(content.wechat.profile,'阿扎马特');
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync('client/public'+content.wechat.image)).digest('hex'),content.wechat.sha256);
  assert.equal(content.wechat.sha256,'66e940fee43c86c1234fd87c963a794d53245383b0db49c5c3bd766112be4d88');
});
test('supplier WhatsApp uses the unchanged managed-link contract without reporting a customer lead',()=>{
  const html=fs.readFileSync('dist/public/zh/suppliers/index.html','utf8');
  assert.match(html,/<a\b(?=[^>]*href="https:\/\/wa\.me\/77714177925")(?=[^>]*data-aca-contact-managed="react")[^>]*>/);
  const tracker=[...fs.readFileSync('client/index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes("document.addEventListener('click'"));assert(tracker);
  const events=[],attributes=new Map([['href','https://wa.me/77714177925'],['data-aca-contact-managed','react']]);let handler;
  vm.runInNewContext(tracker,{document:{addEventListener:(_,fn)=>{handler=fn;}},window:{__ACA_ANALYTICS_EXCLUDE__:false,__ACA_COOKIE_CONSENT__:{analytics:true,marketing:true},gtag:(...args)=>events.push(args),ttq:{track:(...args)=>events.push(args)}}});
  handler({isTrusted:true,target:{closest:()=>({getAttribute:name=>attributes.get(name)||null})}});
  assert.deepEqual(events,[],'supplier contact is not customer lead intent');
});
test('all four supplier documents have real direct contacts without a fake form, collection or receipt',()=>{
  for(const locale of mainLocales){
    const t=content.locales[locale],html=fs.readFileSync(`dist/public${t.path}index.html`,'utf8');
    assert(html.includes(t.intro),locale);assert(html.includes(content.wechat.url.replaceAll('&','&amp;')),locale);
    assert(html.includes('href="https://wa.me/77714177925"'),locale);
    assert(html.includes('href="mailto:info@acahydraulic.kz"'),locale);
    assert(html.includes(content.wechat.image));assert(html.includes(content.wechat.id));
    assert(!/<(?:form|input|textarea|select)\b/i.test(html),locale);
    assert(!/type="submit"|supplier-pilot|supplier_draft|requestId/.test(html),locale);
    assert(!/href="\/(?:en\/|kk\/|zh\/)?account\//.test(html),locale);
    assert.equal((html.match(/<h1\b/g)||[]).length,1,locale);
    assert(!Object.hasOwn(t,'preview'));assert(!Object.hasOwn(t,'submit'));assert(!Object.hasOwn(t,'account'));
  }
});
test('main release contains no account preview route, experimental pricing pipeline or non-working supplier submission',()=>{
  const app=fs.readFileSync('client/src/App.tsx','utf8');
  assert(!/AccountPreview|path="\/account"|portal-contract/.test(app));
  assert(!fs.existsSync('dist/public/account/index.html'));
  for(const file of ['client/src/pages/AccountPreview.tsx','tools/supplier_pilot.py','scripts/preview-quote-price-policy.mjs'])assert(!fs.existsSync(file),file);
  const manifest=JSON.parse(fs.readFileSync('dist/public/.vite/manifest.json','utf8'));
  assert(!Object.keys(manifest).some(file=>/AccountPreview|supplier-countries|supplier-pilot/.test(file)));
  for(const locale of mainLocales)for(const route of ['/','/services/','/catalog/','/cases/','/about/','/contacts/','/services/mobile-repair/','/suppliers/']){
    const href=mainLocaleHref(route,locale),html=fs.readFileSync(`dist/public${href}index.html`,'utf8');
    assert(!/href="\/(?:en\/|kk\/|zh\/)?account(?:\/|["?#])/.test(html),href);
  }
});

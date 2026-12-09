import assert from 'node:assert/strict';

export async function checkCatalogPagination(page, origin) {
 const ready=()=>page.waitForFunction(()=>document.querySelector('[data-index-complete]')?.dataset.indexComplete==='true');
 await page.goto(origin+'/catalog/category/controllers/?page=2',{waitUntil:'networkidle'});await ready();
 const input=page.locator('#catalog-search input').first();await input.fill('controller');
 await page.waitForFunction(()=>document.querySelector('[data-page]')?.dataset.page==='1');
 assert(await input.evaluate(n=>n===document.activeElement),'editing must keep input focus');
 await page.goto(origin+'/catalog/category/controllers/?page=999999',{waitUntil:'networkidle'});await ready();
 const total=Number(await page.locator('[data-result-count]').getAttribute('data-result-count'));
 const last=Math.ceil(total/10);await page.waitForURL(url=>url.searchParams.get('page')===String(last));
 assert.equal(await page.locator('.aca-product-card').count(),total%10||10);
 await page.goto(origin+'/catalog/?q=267-2755',{waitUntil:'networkidle'});await ready();
 const found=page.locator('.aca-product-card, .aca-pump-row').filter({hasText:'267-2755'});
 await found.first().waitFor();
 const pumpRow=page.locator('.aca-pump-row').filter({hasText:'267-2755'}).first();
 if (await pumpRow.count()) {
  await page.evaluate(() => { window.open = url => { window.__catalogTestWhatsApp = String(url); return null; }; });
  await pumpRow.click();
  await page.locator('.aca-pump-request').click();
  const link=await page.evaluate(() => window.__catalogTestWhatsApp);
  assert(new URL(link).searchParams.get('text').includes('267-2755'), 'exact CAT number is in the quote draft');
 } else {
  const link=await found.first().locator('a[href^="https://wa.me/"]').getAttribute('href');
  assert(new URL(link).searchParams.get('text').includes('267-2755'));
 }
 const handles=[];
 await page.goto(origin+'/parts/engines-complete/',{waitUntil:'networkidle'});
 for(let number=1;number<=3;number++) {
  await page.waitForFunction(n=>document.querySelector('[data-engine-page]')?.dataset.enginePage===String(n),number);
  const count=await page.locator('[data-engine-product-card], [data-complete-engine-offer-card]').count();assert.equal(count,number<3?10:6);
  handles.push(...await page.locator('[data-engine-product-link]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))));
  if(number<3) await page.locator('[data-page-next]').click();
 }
 assert.equal(new Set(handles).size,25);assert.equal(handles.length,25);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 return { pagination: 'pass', filterFocus: 'pass', lastPage: 'pass', oemWhatsApp: 'pass', enginePages: [10, 10, 6], allEngineFamilies: 25 };
}


export async function checkPumpQuoteRows(browser, origin, engineName) {
 const context=await browser.newContext({viewport:{width:390,height:844},locale:'ru-RU'});
 try {
  await context.addInitScript(() => {
   window.open = url => { window.__catalogTestWhatsApp = String(url); return null; };
  });
  await context.route('**/*',route=>route.request().url().startsWith(origin+'/') ? route.continue() : route.abort());
  const page=await context.newPage();
  const search=origin+'/catalog/category/hydraulic-pumps/?q=401-00356A';
  const variants=[
   ['ACA-240820-10','DH220LC','K3V112DT','401-00356a-401-00356-2401-9225-k3v112dt-hydraulic-pump'],
   ['ACA-250408-25','S225LC-V','K3V112DT','401-00356a-excavator-hydraulic-pump-k3v112dt-for-s225lc-v'],
   ['ACA-250408-43','S225NLC-V','K3V112DTP','401-00356a-excavator-hydraulic-pump-k3v112dtp-for-s225lc-v-s225nlc-v'],
  ];
  for(const [sku,model,series,slug] of variants) {
   await page.goto(search,{waitUntil:'domcontentloaded'});
   const consent=page.getByRole('button',{name:'Только обязательные',exact:true});
   if(await consent.isVisible()) await consent.click();
   const rows=page.locator('.aca-pump-row');
   const row=rows.filter({hasText:sku});
   await row.waitFor();
   assert.equal(await rows.count(),3,`${engineName}: the shared OEM has three distinct results`);
   assert((await row.innerText()).includes(model));
   assert.equal(await row.getAttribute('href'),`/catalog/${slug}/`);
   await row.click();
   const button=page.getByRole('button',{name:'Узнать цену',exact:true});
   await button.waitFor();
   assert((await page.locator('.aca-pump-identity').innerText()).includes(sku));
   assert((await page.locator('.aca-pump-identity h1').innerText()).endsWith(series));
   assert.equal(await button.count(),1);
   await button.click();
   const link=new URL(await page.evaluate(()=>window.__catalogTestWhatsApp));
   assert.equal(link.origin,'https://wa.me');
   assert.equal(link.pathname,'/77714177925');
   const draft=link.searchParams.get('text');
   assert(draft.includes(sku));
   assert(draft.includes(`https://acahydraulic.kz/catalog/${slug}/`));
  }
 } finally { await context.close(); }
}

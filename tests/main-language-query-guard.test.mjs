import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {mainLocales,mainLocaleTags,mainPagePaths,mainLocaleHref} from '../shared/main-locales.mjs';

const html=fs.readFileSync('client/index.html','utf8');
const script=html.match(/<script id="aca-main-language-query">([\s\S]*?)<\/script>/)?.[1];
assert(script,'early same-origin language navigation guard is required');
assert(html.indexOf('id="aca-main-language-query"')<html.indexOf('</head>'));

function click(current,href,lang='en',isAnchor=true){
  const attributes={href,hreflang:lang},registrations=[];
  const link={getAttribute:key=>attributes[key],setAttribute:(key,value)=>{attributes[key]=value;}};
  const document={addEventListener:(name,handler,capture)=>registrations.push({name,handler,capture})};
  vm.runInNewContext(script,{URL,location:new URL(current),document},{timeout:100});
  assert.equal(registrations.length,1);
  assert.equal(registrations[0].name,'click');
  assert.equal(registrations[0].capture,true,'must update native navigation before the default action');
  registrations[0].handler({target:{closest:selector=>{assert.equal(selector,'a[href][hreflang]');return isAnchor?link:null;}}});
  return attributes.href;
}

test('all 32 pages preserve article, campaign and hash before application hydration',()=>{
  for(const page of mainPagePaths)for(const source of mainLocales)for(const target of mainLocales){
    if(source===target)continue;
    const suffix='?q=83073386&utm_source=google&utm_medium=cpc&utm_campaign=LOCAL_TRANSLATION_QA&gclid=SYNTHETIC_ONLY#catalog-search';
    const current='https://acahydraulic.kz'+mainLocaleHref(page,source)+suffix;
    assert.equal(click(current,mainLocaleHref(page,target),mainLocaleTags[target]),mainLocaleHref(page,target)+suffix);
  }
});

test('query guard leaves external channels, unrelated sections and legacy product URLs unchanged',()=>{
  const current='https://acahydraulic.kz/catalog/?q=83073386';
  for(const href of ['https://example.com/en/catalog/','https://wa.me/77714177925','mailto:info@acahydraulic.kz','/en/contacts/','/catalog/pump-danfoss-83073386/','javascript:void(0)'])assert.equal(click(current,href),href);
  assert.equal(click('https://acahydraulic.kz/stock/441509/?q=441509','/en/'),'/en/');
  assert.equal(click(current,'/fr/catalog/','fr'),'/fr/catalog/');
  assert.equal(click(current,'/en/catalog/','en',false),'/en/catalog/');
});

test('query values stay encoded and are never interpreted as markup or code',()=>{
  const current=new URL('https://acahydraulic.kz/zh/catalog/');
  current.searchParams.set('q','83073386 & <script>blocked</script>');
  current.hash='catalog-search';
  const result=new URL(click(current.href,'/en/catalog/'),current);
  assert.equal(result.origin,current.origin);
  assert.equal(result.searchParams.get('q'),'83073386 & <script>blocked</script>');
  assert.equal(result.hash,current.hash);
});

import fs from 'node:fs'
import parts from '../shared/stock-parts.json' with {type:'json'}
const root='dist/public', origin='https://acahydraulic.kz'
const dana='/dana-spicer/', all='/stock/'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const norm=s=>s.toLowerCase().replace(/[^а-яёa-z0-9]/g,'')
const urls=new Set()
const items=parts.map(([sku,name,available,image])=>{
 const brand=/\b(dana|spicer)\b/i.test(name)
 const path=(brand?dana:all)+sku.toLowerCase().replaceAll('/','-').replaceAll('а','a')+'/'
 const status=available?'В наличии':'Уточнить наличие'
 const type=name.match(/[А-Яа-яЁё][А-Яа-яЁё-]+/)?.[0]||'Запчасть'
 return {sku,name,available,image,brand,path,status,type}
})
// Reuse exact catalogue numbers when a full index is present at build time.
const index=root+'/catalog-data/search-index.json'
if(fs.existsSync(index)){
 const matches=new Map()
 for(const product of JSON.parse(fs.readFileSync(index,'utf8'))){
  for(const key of [product.sku,product.mpn]){
   if(key && product.handle)matches.set(String(key).trim().toUpperCase(),product.handle)
  }
 }
 for(const item of items){
  const handle=matches.get(item.sku.toUpperCase())
  if(handle && /^[a-z0-9_-]+$/i.test(handle)){
   item.path='/catalog/'+handle+'/'
   item.reuse=true
  }
 }
}
const branded=items.filter(i=>i.brand)
const link=i=>`<a class="item" href="${i.path}"><strong>${esc(i.sku)}</strong><span>${esc(i.name)}</span><small>${i.status}</small></a>`
function render(path,title,desc,body,preview){
 if(urls.has(path)||!/^\/[a-z0-9./-]+\/$/.test(path))throw Error(path)
 urls.add(path)
 const url=origin+path
 fs.mkdirSync(root+path,{recursive:true})
 fs.writeFileSync(root+path+'index.html',`<!doctype html><html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${origin}${preview || "/webdev-static-assets/og-image-20261024.jpg"}"><meta property="og:image:type" content="${preview ? 'image/webp' : 'image/jpeg'}">
<link rel="stylesheet" href="/stock.css"><script src="/analytics-gate.js"></script></head><body>
<header><a href="/"><b>ACA</b> HYDRAULIC</a><a href="tel:+77714177925">+7 771 417 79 25</a></header>
<main><nav><a href="/catalog/">Каталог</a> · <a href="/dana-spicer/">Dana Spicer</a> · <a href="/stock/">Все позиции склада</a></nav>
${body}</main></body></html>`)
}
for(const i of items){
 if(i.reuse)continue
 const {sku,name,brand,status,type,path,image}=i
 const label=image?.title || type+' '+(brand?'Dana Spicer ':'')+sku
 const related=items.filter(j=>j.type===type&&j.brand===brand&&j!==i).slice(0,3)
 const msg='Здравствуйте! Уточните цену и доступное количество по артикулу '+sku+' ('+name+').'
 render(path,(image?.seoTitle || label)+' | ACA Hydraulic',image?.description || label+'. '+status+'. Цена по запросу. Сверим маркировку детали и согласуем доставку по Казахстану.',
 `<p class="tag">${status} · Цена по запросу</p><h1>${esc(label)}</h1>
 ${image?.photos ? `<div class="stock-gallery">${image.photos.map(([src,alt])=>`<a href="${esc(src)}"><img src="${esc(src)}" alt="${esc(label)} — ${esc(alt)}"></a>`).join("")}</div><p>${esc(image.detail)}</p>` : ""}
 <article><strong>Артикул ${esc(sku)}</strong><p>${esc(name)}</p>
 <a class="cta" href="https://wa.me/77714177925?text=${encodeURIComponent(msg)}">Уточнить цену в WhatsApp</a></article>
 <h2>Как проверить совместимость</h2>
 <p>Пришлите фото маркировки детали и таблички узла, модель техники и нужное количество. Если в описании указано несколько номеров, перед заказом проверим соответствие вашему узлу.</p>
 ${related.length?'<h2>Другие позиции каталога</h2>'+related.map(link).join(''):''}`,image?.photos?.[0][0])
}
for(const [path,list,title] of [[dana,branded,'Запчасти Dana Spicer в Казахстане'],[all,items,'Склад запчастей для спецтехники']]){
 render(path,title+' | ACA Hydraulic',title+'. Поиск по артикулу и маркировке. Уточните цену, количество и доставку из Астаны в WhatsApp.',
 `<p class="tag">Астана · Казахстан</p><h1>${title}</h1>
 <p>${path===dana?'Подберите детали мостов и трансмиссий Dana Spicer. Ищите сальники, уплотнения, валы и подшипники по номеру на детали или упаковке.':'Здесь собраны запчасти разных марок. Для поиска достаточно части номера или названия.'} Точки и дефисы можно пропустить. Цена по запросу.</p>
 <label>Артикул или название<input type="search" placeholder="Например, 001.03.4328"></label>
 <p role="status">${list.length} позиций</p><div>${list.map(link).join('')}</div>
 <script>
 const field=document.querySelector('input'), norm=${norm}
 const rows=Array.from(document.querySelectorAll('.item'),el=>[el,norm(el.textContent)])
 function filter(){
 const q=norm(field.value)
 let count=0
 for(const [el,name] of rows)if(!(el.hidden=!name.includes(q)))count++
 document.querySelector('[role=status]').textContent=count?'Найдено позиций — '+count:'Совпадений нет. Проверьте номер или позвоните нам.'
 }
 field.value=new URLSearchParams(location.search).get('q')||''
 field.oninput=filter
 filter()
 </script>`)
}
fs.writeFileSync(root+'/sitemap-stock.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...urls].map(p=>'<url><loc>'+origin+p+'</loc></url>').join('\n')+'</urlset>')
console.log({stock:items.length,dana:branded.length,available:branded.filter(i=>i.available).length})

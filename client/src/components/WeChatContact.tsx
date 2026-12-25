import {useState} from 'react';
import content from '@shared/supplier-contact.json';
import {currentMainLocale} from '@/lib/mainText';

/** The owner's original QR and ID, shared with the supplier page. No transport. */
export default function WeChatContact(){
  const t=content.locales[currentMainLocale()];
  const [status,setStatus]=useState('');
  const copy=async()=>{
    try{await navigator.clipboard.writeText(content.wechat.id);setStatus(t.copied);}
    catch{setStatus(t.copyFallback);}
  };
  return <section className="main-wechat-contact" aria-label="WeChat">
    <h2>WeChat</h2><p>{t.owner}</p>
    <p><span>{t.wechatId}: </span><code>{content.wechat.id}</code></p>
    <div className="main-wechat-actions"><a href={content.wechat.url} target="_blank" rel="noopener noreferrer">{t.openWechat}</a><button type="button" onClick={copy}>{t.copy}</button></div>
    <p role="status" aria-live="polite">{status}</p>
    <details><summary>{t.qr}</summary><img src={content.wechat.image} alt={`${t.wechatId}: ${content.wechat.id}`} width="888" height="1191" loading="lazy" /></details>
    <p>{t.wechatFallback}</p>
  </section>;
}

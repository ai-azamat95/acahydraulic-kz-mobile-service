import {useLocation} from 'wouter';
import {mainPagePaths,mainLocalePath} from '@shared/main-locales.mjs';
import {currentMainLocale,tr} from '@/lib/mainText';

export default function MainOriginalNotice(){
  const [path]=useLocation();
  if(currentMainLocale()==='ru'||!mainPagePaths.includes(mainLocalePath(path).path)||mainLocalePath(path).path==='/suppliers/')return null;
  return <p className="main-original-notice" role="note">{tr('Подробные карточки товаров, отдельные кейсы и другие страницы пока открываются на русском языке.')}</p>;
}

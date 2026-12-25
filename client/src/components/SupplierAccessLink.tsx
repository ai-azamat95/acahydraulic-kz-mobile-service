import {mainHref,tr} from '@/lib/mainText';

export default function SupplierAccessLink() {
  return <div className="main-supplier-links"><a href={mainHref('/suppliers/')} className="main-supplier-link"><strong>{tr('Поставщикам')}</strong><small>供应商 · Suppliers</small></a></div>;
}

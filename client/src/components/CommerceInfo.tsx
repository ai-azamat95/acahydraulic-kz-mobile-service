import {tr,localizedHref} from '@/lib/mainText';
import { Link } from "@/components/MainLink";
import merchant from "../../../shared/merchant.json";

export function CommerceLinks({ hidePayment = false }: { hidePayment?: boolean } = {}) {
  return <nav aria-label={tr("Условия заказа")} className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
    {[["/payment/", "Оплата"], ["/offer/", "Публичная оферта"], ["/delivery-and-returns/", "Доставка и возврат"], ["/privacy/", "Конфиденциальность"], ["/terms/", "Условия сайта"]].filter(([href]) => !hidePayment || href !== "/payment/").map(([href, label]) =>
      <Link key={href} href={localizedHref(href)} className="inline-flex min-h-11 items-center text-[#FFC000] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC000]">{tr(label)}</Link>)}
  </nav>;
}

export function MerchantDetails() {
  const rows = [["Продавец и получатель оплаты", merchant.name], ["БИН", merchant.bin], ["Юридический адрес", merchant.legalAddress], ["Место работы и самовывоза", merchant.businessAddress], ["Режим работы", merchant.hours], ["Валюта расчётов", merchant.currency]];
  return <dl className="space-y-3 text-sm leading-relaxed">{rows.map(([label, value]) =>
    <div key={label} className="grid gap-1 border-b border-white/10 pb-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
      <dt className="font-semibold text-white">{tr(label)}</dt><dd className="min-w-0 break-words text-gray-300">{tr(value)}</dd>
    </div>)}</dl>;
}

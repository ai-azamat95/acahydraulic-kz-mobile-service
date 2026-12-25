import {tr,localizedHref} from '@/lib/mainText';
import { CreditCard, Landmark, LockKeyhole } from "lucide-react";

const cardLabels = {
  visa: "Visa",
  mastercard: "Mastercard",
  unionpay: "UnionPay",
} as const;

type EpayAvailability =
  | { mode: "disabled" }
  | { mode: "individual-bank-links"; networks: readonly (keyof typeof cardLabels)[] };

// Change only after the owner confirms live ePay, receipt handling and the
// supported networks. This is display only; no API, public link or debit.
export const getEpayAvailability = (): EpayAvailability => ({ mode: "disabled" });
const halykInfoHref = "https://halykbank.kz/business/payment/epay";

export function CardNetworkMarks({ networks }: { networks: readonly (keyof typeof cardLabels)[] }) {
  return (
    <ul className="mt-2 flex flex-wrap items-center gap-2" aria-label={tr("Принимаемые карты")}>
      <li><a href={localizedHref(halykInfoHref)} className="inline-flex min-h-11 items-center rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC000]" aria-label={tr("Информация о Halyk ePay, не платёжная ссылка")}><img src="/payment/marks/halyk.svg" alt="Halyk" width="76" height="24" className="rounded bg-white px-1 py-0.5" /></a></li>
      {networks.map(network => <li key={network}><img src={`/payment/marks/${network}.svg`} alt={tr(cardLabels[network])} width="36" height="24" /></li>)}
    </ul>
  );
}

export function PaymentMethods({ id, compact = false }: { id: string; compact?: boolean }) {
  const epay = getEpayAvailability();
  return (
    <section aria-labelledby={id} className={compact ? "mt-5 border-t border-white/10 pt-4" : "border-l-2 border-[#FFC000] bg-[#191919] p-4 sm:p-6"}>
      <h2 id={id} className={compact ? "text-sm font-bold text-white" : "text-xl font-bold text-white"}>{tr("Способы оплаты")}</h2>
      <div className={compact ? "mt-3 grid gap-3" : "mt-4 grid gap-3 sm:grid-cols-2"}>
        <div className="flex min-w-0 items-start gap-3 rounded border border-white/15 bg-[#151515] p-3">
          <Landmark className="mt-0.5 h-5 w-5 shrink-0 text-[#FFC000]" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold text-white">{tr("Банковский перевод")}</p>
            <p className="mt-1 text-sm leading-5 text-gray-300">{tr("По счёту после подтверждения заказа.")}</p>
          </div>
        </div>
        <div className="flex min-w-0 items-start gap-3 rounded border border-white/15 bg-[#151515] p-3">
          <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold text-white">{tr("Оплата картой через Halyk ePay")}</p>
            {epay.mode === "disabled" ? (
              <p className="mt-1 text-sm leading-5 text-gray-300">{tr("Пока недоступна.")}</p>
            ) : (
              <>
                <p className="mt-1 text-sm leading-5 text-gray-300">{tr("По индивидуальной ссылке банка для подтверждённого заказа.")}</p>
                <CardNetworkMarks networks={epay.networks} />
              </>
            )}
          </div>
        </div>
      </div>
      <p className="mt-3 flex gap-2 text-xs leading-5 text-gray-300">
        <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-[#FFC000]" aria-hidden="true" />
        {tr("Не вводите и не отправляйте реквизиты карты на сайте, по почте или в чате.")}</p>
    </section>
  );
}

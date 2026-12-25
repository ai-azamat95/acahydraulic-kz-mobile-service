import {localizedHref,tr} from '@/lib/mainText';
import { ArrowRight, Landmark } from "lucide-react";
import { Link } from "@/components/MainLink";
import { CardNetworkMarks, getEpayAvailability } from "@/components/PaymentMethods";

const paymentCopy = {
  ru: {
    title: "Способы оплаты",
    invoice: "Банковский перевод по счёту",
    note: "Выставляем счёт после согласования заказа.",
    terms: "Условия оплаты",
  },
  kz: {
    title: "Төлем тәсілдері",
    invoice: "Шот бойынша банк аударымы",
    note: "Тапсырысты келіскеннен кейін шот ұсынамыз.",
    terms: "Төлем шарттары",
  },
  en: {
    title: "Payment methods",
    invoice: "Bank transfer by invoice",
    note: "We issue an invoice after confirming your order.",
    terms: "Payment terms",
  },
} as const;

export function HomePaymentHint() {
  return (
    <Link href={localizedHref("/payment/")} data-home-payment-hint
      className="mt-3 inline-flex min-h-11 max-w-full items-center gap-2 rounded border border-[#dfbb79]/35 bg-[#141819]/85 px-3 text-sm font-medium text-[#f1e0b7] transition-colors hover:border-[#dfbb79] hover:bg-[#27251d]">
      <Landmark className="h-4 w-4 shrink-0 text-[#dfbb79]" aria-hidden="true" />
      {tr("Оплата по счёту")}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </Link>
  );
}

export function PaymentTrustFooter({ language = "ru" }: { language?: keyof typeof paymentCopy }) {
  const copy = paymentCopy[language];
  const epay = getEpayAvailability();
  return (
    <section aria-label={tr(copy.title)} data-payment-footer
      className="grid gap-3 rounded border border-[#d8bb80]/25 bg-[#151917] px-4 py-4 text-sm text-gray-300 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:px-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#d3b47d]">{tr(copy.title)}</p>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <Landmark className="mt-0.5 h-5 w-5 shrink-0 text-[#dfbb79]" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-semibold text-white">{tr(copy.invoice)}</p>
              <p className="mt-1 text-xs leading-5 text-gray-300">{tr(copy.note)}</p>
            </div>
          </div>
          {epay.mode === "individual-bank-links" && <CardNetworkMarks networks={epay.networks} />}
        </div>
      </div>
      <Link href={localizedHref("/payment/")}
        className="inline-flex min-h-11 w-fit max-w-full items-center gap-2 text-sm font-semibold text-[#e6ca94] underline decoration-[#d3b47d]/50 underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfbb79]">
        {tr(copy.terms)} <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </Link>
    </section>
  );
}

import {tr,localizedHref} from '@/lib/mainText';
import { Link } from "@/components/MainLink";
import { publicAsset } from "@/lib/assets";
import { catalogSearchHref } from "@/lib/catalogLinks";
import { pumpCasePath, pumpOptions } from "@/content/pumpCases";
import type { CatalogLanguage } from "@/content/partsCatalog";

type SupplyPumpOffer = {
  id: string;
  name: string;
  image: string;
  price: string | null;
  brands: string[];
  tags: string[];
  caseAnchor: string;
  query: string;
  href?: string;
  status: Record<CatalogLanguage, string>;
};

export const supplyPumpOffers: SupplyPumpOffer[] = [
  { id: "sany-k5v160dt", name: "K5V160DT", image: "k5v160dt-delivery.webp", price: null,
    brands: ["sany"], tags: ["K5V160DT", "SANY", "SY365H", "hydraulic pump"],
    caseAnchor: "sany-completed", query: "K5V160DT",
    status: { ru: "Кейс SANY SY365H: установлен, машина запущена", kz: "SANY SY365H: орнатылды, техника іске қосылды", en: "SANY SY365H case: installed, machine running" } },
  { id: pumpOptions[0].id, name: pumpOptions[0].name, image: pumpOptions[0].image, price: pumpOptions[0].price,
    brands: [], tags: ["K5V80DTP", "China", "Китай", "hydraulic pump"],
    caseAnchor: pumpOptions[0].id, query: "K5V80DTP",
    status: { ru: "Китайский насос · поставка под заказ", kz: "Қытай сорғысы · тапсырыс бойынша", en: "Chinese pump · supplied to order" } },
  { id: pumpOptions[1].id, name: pumpOptions[1].name, image: pumpOptions[1].image, price: pumpOptions[1].price,
    brands: ["hitachi"], tags: ["HANDOK", "H5V80DTP", "K5V80DTP", "Hitachi", "ZX160W", "hydraulic pump"],
    caseAnchor: "hitachi-order", query: "HANDOK", href: "/catalog/handok-h5v80dtp-12t-ykskr-9k00-korean-hydraulic-pump",
    status: { ru: "Корейский аналог · доставка по Казахстану включена", kz: "Корея баламасы · Қазақстан бойынша жеткізу кіреді", en: "Korean alternative · Kazakhstan delivery included" } },
];

const labels = {
  ru: { title: "Насосы из наших поставок", intro: "Реальные фото, цены и история заказа. Можно заказать насос отдельно или обсудить доставку с заменой.", quote: "Цена по исполнению", unit: "Стоимость насоса · под заказ", details: "Открыть предложение", find: "Искать запчасти этой серии", note: "Совместимость проверяем по шильдику и подключениям. Условия доставки указаны в карточке каждого предложения; работы по замене рассчитываются отдельно.", more: "Другие варианты в каталоге", empty: "Других совпадений в каталоге пока нет. Измените запрос или отправьте шильдик для подбора." },
  kz: { title: "Біздің жеткізілімдердегі сорғылар", intro: "Нақты фотолар, бағалар және тапсырыс тарихы. Сорғыны жеке немесе ауыстыру қызметімен бірге талқылаңыз.", quote: "Нұсқасына қарай есептеледі", unit: "Сорғы бағасы · тапсырыс бойынша", details: "Сорғы және тапсырыс тарихы", find: "Осы серияның бөлшектерін іздеу", note: "Сәйкестікті тақтайша мен қосылымдар бойынша тексереміз. Жеткізу мен жұмыстар бөлек есептеледі.", more: "Каталогтағы басқа нұсқалар", empty: "Каталогта басқа сәйкестік жоқ. Сұрауды өзгертіңіз немесе таңдау үшін тақтайша фотосын жіберіңіз." },
  en: { title: "Pumps from our supply projects", intro: "Real photos, prices and order history. Request a pump on its own or discuss delivery and replacement.", quote: "Price by configuration", unit: "Pump price · supplied to order", details: "Pump and order history", find: "Search parts in this series", note: "We check the nameplate and connections for fitment. Delivery and labour are quoted separately.", more: "More catalogue options", empty: "No other catalogue matches yet. Adjust the search or send a nameplate photo for help." },
};
export const pumpSupplyLabels = labels;

export default function PumpSupplyOffers({ offers, language }: { offers: typeof supplyPumpOffers; language: CatalogLanguage }) {
  if (!offers.length) return null;
  const t = labels[language];
  return <section id="aca-supply-offers" aria-labelledby="aca-supply-title" className="mb-10 scroll-mt-24">
    <h2 id="aca-supply-title" className="font-bebas text-3xl font-bold md:text-4xl">{tr(t.title)}</h2>
    <p className="mt-3 max-w-3xl leading-relaxed text-gray-600">{tr(t.intro)}</p>
    <div className="mt-6 grid gap-4 md:grid-cols-3">
      {offers.map(offer => {
        const offerHref = offer.href || `${pumpCasePath}#${offer.caseAnchor}`;
        return <article key={offer.id} data-supply-offer={offer.id} className="flex min-w-0 flex-col rounded-lg border border-gray-200 bg-white text-gray-900 p-4 md:p-5">
        <Link href={localizedHref(offerHref)} aria-label={`${tr(t.details)}: ${tr(offer.name)}`} className="block rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFC000]">
          <img src={publicAsset(`media/pump-cases/${offer.image}`)} alt={tr(offer.name)} width={640} height={640} loading="lazy" className="h-48 w-full rounded bg-gray-100 object-contain" />
        </Link>
        <h3 className="mt-4 break-words text-xl font-bold">{tr(offer.name)}</h3>
        <p className="mt-2 text-2xl font-bold text-gray-900">{tr(offer.price || t.quote)}</p>
        <p className="mt-1 text-xs text-gray-600">{tr(offer.price ? t.unit : "SANY SY365H")}</p>
        <p className="my-4 flex-1 text-sm leading-relaxed text-gray-600">{tr(offer.status[language])}</p>
        <Link href={localizedHref(offerHref)} className="flex min-h-11 items-center justify-center rounded bg-[#FFC000] px-3 py-2 text-center text-sm font-bold text-black hover:bg-[#eab000] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC000]">{tr(t.details)}</Link>
        <Link href={localizedHref(catalogSearchHref(offer.query))} className="mt-2 inline-flex min-h-11 items-center text-sm text-[#8a6100] underline underline-offset-4">{tr(t.find)}</Link>
      </article>})}
    </div>
    <p className="mt-4 text-sm leading-relaxed text-gray-600">{tr(t.note)}</p>
  </section>;
}

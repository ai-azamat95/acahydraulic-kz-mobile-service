import {tr,localizedHref} from '@/lib/mainText';
import pumpBrandHighlights from "@shared/catalog-pump-brand-highlights.json";
import { ArrowRight, Gauge } from "lucide-react";
import { Link } from "@/components/MainLink";

type PumpBrandNavigationProps = {
  source: "home" | "hydraulic-pumps";
  className?: string;
};

export function PumpBrandNavigation({
  source,
  className = "",
}: PumpBrandNavigationProps) {
  if (source === "hydraulic-pumps") {
    const brands = Object.values(pumpBrandHighlights);
    return (
      <section className={`rounded-lg border border-gray-200 bg-white p-4 text-[#17242b] ${className}`} data-pump-brand-navigation={source}>
        <h2 className="text-base font-bold">{tr("Насосы по брендам")}</h2>
        <nav className="mt-2 flex flex-wrap gap-2" aria-label={tr("Насосы по брендам")}>
          {brands.map(brand => (
            <Link key={brand.href} href={localizedHref(brand.pumpHref)} className="inline-flex min-h-11 items-center gap-2 rounded border border-gray-300 px-3 text-sm font-semibold text-[#17242b] hover:border-[#b77d00] hover:bg-[#fff3d4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8a6100]">
              {tr(brand.navigationTitle)}<ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
            </Link>
          ))}
        </nav>
        <details className="mt-2 text-sm text-gray-700">
          <summary className="min-h-11 cursor-pointer py-2">{tr("Как выбрать по номеру")}</summary>
          <p className="mt-1">{tr("Выберите насос по точному номеру. Исполнение подтверждаем по шильдику до заказа.")}</p>
          {brands.map(brand => <p className="mt-2" key={brand.href}>{tr(brand.navigationText)}</p>)}
        </details>
      </section>
    );
  }

  return (
    <section
      className={`rounded-xl border border-[#FFC000]/35 bg-[#17140b] p-5 md:p-7 ${className}`}
      aria-labelledby={`pump-brand-navigation-${source}`}
      data-pump-brand-navigation={source}
    >
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFC000]">
          {tr("Каталог по производителю насоса")}</p>
        <h2
          id={`pump-brand-navigation-${source}`}
          className="aca-pump-brand-heading mt-2 font-bebas text-3xl font-bold uppercase tracking-wide text-white md:text-4xl"
        >
          {tr("Bosch Rexroth и Danfoss / Sauer-Danfoss")}</h2>
        <p className="mt-2 leading-relaxed text-gray-300">
          {tr("Откройте существующий каталог бренда и выберите насос по точному номеру. Исполнение подтверждаем по шильдику до заказа.")}</p>
      </div>
      <nav
        className="mt-5 grid gap-3 md:grid-cols-2"
        aria-label={tr("Каталоги насосов Bosch Rexroth и Danfoss")}
      >
        {Object.values(pumpBrandHighlights).map(brand => (
          <Link
            key={brand.href}
            href={localizedHref(brand.pumpHref)}
            className="group flex min-h-32 items-start gap-4 rounded-lg border border-white/15 bg-[#0e0e0e] p-5 transition hover:border-[#FFC000]/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC000]"
          >
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#FFC000]/10 text-[#FFC000]"
              aria-hidden="true"
            >
              <Gauge className="h-6 w-6" />
            </span>
            <span className="min-w-0">
              <strong className="block text-lg text-white group-hover:text-[#FFC000]">
                {tr(brand.navigationTitle)}
              </strong>
              <span className="mt-2 block text-sm leading-relaxed text-gray-400">
                {tr(brand.navigationText)}
              </span>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[#FFC000]">
                {tr("Открыть насосы")}{tr(" ")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </span>
          </Link>
        ))}
      </nav>
    </section>
  );
}

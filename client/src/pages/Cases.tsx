import {tr,localizedHref} from '@/lib/mainText';
import RepairEvidence from "@/components/RepairEvidence";
import PumpCaseTeaser from "@/components/PumpCaseTeaser";
import { useState } from "react";
import { Link } from "@/components/MainLink";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Eye, ExternalLink, FileText, Filter, Phone, PlayCircle, Video } from "lucide-react";
import { SEO } from "@/components/SEO";
import Cat325VideoCase, { cat325VideoSchema } from "@/components/Cat325VideoCase";
import xz320eRepair from "../../../shared/xcmg-xz320e-repair-case.json";
import { caseCatalogHref } from "@/lib/caseConversion";

type RepairCase = {
  id: string;
  title: string;
  category: "excavators" | "hdd";
  categoryLabel: string;
  problem: string;
  work: string;
  result: string;
  videoUrl: string;
  videoLabel: string;
  views: string;
  note?: string;
  casePath?: string;
};

const cases: RepairCase[] = [
  {
    id: "cat-330d2l-drowned",
    title: "Caterpillar 330D2L — восстановление после затопления",
    category: "excavators",
    categoryLabel: "Экскаваторы",
    problem:
      "Экскаватор был затоплен. До нашего выезда технику неоднократно пытались восстановить, но машина не возвращалась к нормальной работе.",
    work:
      "Провели выездную диагностику, последовательно проверили системы машины и выполнили восстановительные работы. Процесс ремонта снят по этапам — от первичного осмотра до финального запуска.",
    result:
      "Экскаватор запущен и возвращён в работу. На TikTok опубликована серия из нескольких частей с диагностикой, ремонтом и итоговой проверкой.",
    videoUrl: "https://www.tiktok.com/@acaservice01/video/7630110235562085650",
    videoLabel: "Смотреть CAT 330D2L в TikTok",
    views: "181 тыс.+",
    note: "Один из самых просматриваемых реальных ремонтов ACA Hydraulic",
  },
  {
    id: "hitachi-330-5g-floating-pressure",
    title: "Hitachi 330-5G — плавает давление, стрела поднимается рывками",
    category: "excavators",
    categoryLabel: "Экскаваторы",
    problem:
      "Машина работала медленно и не развивала нормальную мощность. Давление в гидросистеме было нестабильным, а подъём стрелы сопровождался рывками.",
    work:
      "Провели выездную диагностику гидросистемы, проверку давления, клапанов и работы системы под нагрузкой. Цель — определить фактическую причину до замены дорогостоящих узлов.",
    result:
      "Реальный процесс диагностики и ремонта опубликован в TikTok. Ролик набрал более 111 тысяч просмотров и дал переходы в профиль и телефонные обращения.",
    videoUrl: "https://www.tiktok.com/@acaservice01/video/7529938314011380997",
    videoLabel: "Смотреть Hitachi 330-5G в TikTok",
    views: "111 тыс.+",
    note: "1 616 переходов в профиль и 4 клика по телефону по данным TikTok",
    casePath: "/cases/hitachi-330-5g-plavaet-davlenie-strela-ryvkami",
  },
  {
    id: "cat-330dl-hot-power-loss",
    title: "Caterpillar 330DL — терял мощность после прогрева",
    category: "excavators",
    categoryLabel: "Экскаваторы",
    problem:
      "После прогрева гидравлической системы до рабочей температуры машина теряла мощность. Дополнительно возникала проблема с поворотом и был высокий расход топлива.",
    work:
      "Провели диагностику гидравлики и двигателя под рабочей нагрузкой. В процессе ремонта устранили выявленные неисправности, включая некорректную работу форсунки.",
    result:
      "После ремонта экскаватор работает исправно. Финальная часть ремонта получила десятки тысяч просмотров и реальные переходы к телефонному контакту.",
    videoUrl: "https://www.tiktok.com/@acaservice01/video/7648329720278289672",
    videoLabel: "Смотреть CAT 330DL в TikTok",
    views: "89 тыс.+",
    note: "30 кликов по телефону с этого ролика по данным TikTok",
    casePath: "/cases/cat-330dl-teryaet-moshchnost-na-goryachuyu",
  },
  {
    id: "sany-sy365h-hot-hydraulics",
    title: "SANY SY365H — потеря мощности и рывки гидравлики на горячую",
    category: "excavators",
    categoryLabel: "Экскаваторы",
    problem:
      "При достижении рабочей температуры экскаватор терял мощность, а подъём стрелы сопровождался рывками. Машина требовала комплексной проверки гидравлики и электрической части.",
    work:
      "Провели диагностику, ремонт гидравлики, работу с распределителем, устранение утечек, демонтаж насоса и восстановление электропроводки. Весь процесс опубликован серией видео.",
    result:
      "Гидравлическая и электрическая части восстановлены, показания приведены в норму, экскаватор запущен и готов к работе.",
    videoUrl: "https://www.tiktok.com/@acaservice01/video/7658206304082677000",
    videoLabel: "Смотреть SANY SY365H в TikTok",
    views: "21 тыс.+",
    note: "Есть полная серия: диагностика → ремонт → финальный запуск",
    casePath: "/cases/sany-sy365h-gidravlika-na-goryachuyu",
  },
  {
    id: "xcmg-xz360e-hydraulics",
    title: "XCMG XZ360E — гидравлика не работала, насос оказался исправен",
    category: "hdd",
    categoryLabel: "Буровые / ГНБ",
    problem:
      "Гидравлические функции установки не работали. Первоначально подозрение могло падать на насос, но диагностика показала, что насос исправен.",
    work:
      "Провели поиск причины непосредственно на объекте, проверили гидросистему и управление, нашли фактическую неисправность и восстановили систему без необоснованной замены исправного насоса.",
    result:
      "После ремонта проверили ход установки, работу опор и подъём стрелы. Гидравлическая система работает стабильно.",
    videoUrl: "https://www.tiktok.com/@acaservice01/video/7614139811183545607",
    videoLabel: "Смотреть XCMG XZ360E в TikTok",
    views: "51 тыс.+",
    note: "Реальный пример, почему точная диагностика важнее замены деталей наугад",
  },
];

const categories = [
  { id: "all", label: "Все реальные ремонты" },
  { id: "excavators", label: "Экскаваторы" },
  { id: "hdd", label: "Буровые / ГНБ" },
] as const;

export default function Cases() {
  const [activeCategory, setActiveCategory] = useState<(typeof categories)[number]["id"]>("all");
  const pumpCatalogHref = caseCatalogHref(
    "/catalog/category/hydraulic-pumps/",
    "cases-hub",
  );

  const filteredCases =
    activeCategory === "all" ? cases : cases.filter((item) => item.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-roboto">
      <SEO
        title={tr("Реальные кейсы ремонта спецтехники с видео | ACA Hydraulic")}
        description={tr("Реальные ремонты и поставки ACA Hydraulic: ГНБ XCMG XZ320E, насосы CAT и SANY, двигатель Cummins NTA855 и распределитель HUSCO. Фото и видео работ.")}
        keywords="HUSCO C16E303, гидрораспределитель HIDROMEK 102B, XCMG 803001730, гидронасос XZ200, реальный ремонт спецтехники"
        canonical="/cases"
        schema={cat325VideoSchema}
      />

      <section className="relative py-20 bg-[#111] border-b border-white/10 overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#FFC000]/30 bg-[#FFC000]/10 text-[#FFC000] text-xs font-bold uppercase tracking-wider mb-5">
            <Video className="w-4 h-4" />
            {tr("Только реальные работы")}</div>
          <h1 className="font-bebas text-5xl md:text-7xl text-white mb-6 leading-none">
            {tr("Ремонты и поставки") + " "}<span className="text-[#FFC000]">{tr("из практики")}</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-400 max-w-3xl leading-relaxed">
            {tr("Собственные кейсы диагностики, ремонта и поставки запчастей ACA Hydraulic. Ниже отдельно показаны работы с видео проверки после ремонта или установки. Объём опубликованных доказательств различается по кейсам.")}</p>
        </div>
      </section>

      <RepairEvidence showProcess={false} />

      <section className="border-b border-[#FFC000]/30 bg-[#191600] py-8 md:py-10">
        <div className="container mx-auto flex flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-center">
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-wider text-[#FFC000]">{tr("Подбор по номеру и шильдику")}</p>
            <h2 className="mt-2 font-bebas text-3xl text-white md:text-4xl">{tr("Нужен гидронасос для вашей техники?")}</h2>
            <p className="mt-3 leading-relaxed text-gray-300">
              {tr("Перейдите в каталог гидронасосов, найдите номер или отправьте фото шильдика. Марку, модель машины и исполнение насоса проверяем до расчёта.")}</p>
          </div>
          <Link
            href={localizedHref(pumpCatalogHref)}
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded bg-[#FFC000] px-6 py-3 text-center font-bold text-black hover:bg-[#eab000]"
          >
            {tr("Подобрать гидронасос")}</Link>
        </div>
      </section>

      <section className="border-b border-white/10 bg-[#101010] py-10">
        <div className="container mx-auto grid items-center gap-6 px-4 md:grid-cols-[220px_1fr]">
          <Link href={localizedHref(`${xz320eRepair.casePath}/`)} className="relative mx-auto block w-full max-w-[220px] overflow-hidden rounded-lg bg-black">
            <img src={xz320eRepair.video.poster} alt={tr("Реальные кадры ремонта ГНБ XCMG XZ320E")} width={720} height={1280} loading="lazy" className="aspect-[9/16] max-h-72 w-full object-contain" />
            <span className="absolute inset-0 flex items-center justify-center"><PlayCircle className="h-12 w-12 rounded-full bg-black/60 text-[#FFC000]" aria-hidden="true" /></span>
          </Link>
          <div>
            <p className="text-sm font-bold text-[#FFC000]">{tr("ГНБ · гидробак · замена насоса · проверка в работе")}</p>
            <h2 className="mt-3 text-3xl font-bold text-white">{tr(xz320eRepair.title)}</h2>
            <p className="my-4 max-w-3xl leading-relaxed text-gray-300">{tr(xz320eRepair.summary)}</p>
            <Link href={localizedHref(`${xz320eRepair.casePath}/`)} className="inline-flex min-h-12 items-center rounded bg-[#FFC000] px-5 py-3 font-bold text-black">{tr("Посмотреть ремонт XZ320E")}</Link>
          </div>
        </div>
      </section>

      <Cat325VideoCase />
      <PumpCaseTeaser />
      <section className="border-b border-white/10 bg-[#151515] py-10">
        <div className="container mx-auto grid items-center gap-6 px-4 md:grid-cols-[220px_1fr]">
          <img src="/catalog-assets/husco-c16e303/husco-c16e303-main.webp" alt={tr("Гидрораспределитель HUSCO C16E303 с HIDROMEK HMK 102B")} width={1400} height={1400} loading="lazy" className="h-60 w-full rounded-lg bg-white object-contain" />
          <div>
            <p className="text-sm font-bold text-[#FFC000]">{tr("HIDROMEK 102B · продажа · установка · запуск")}</p>
            <h2 className="mt-3 text-3xl font-bold text-white">{tr("HUSCO C16E303: установка заднего распределителя")}</h2>
            <p className="my-4 max-w-3xl text-gray-300">{tr("Продали и установили распределитель с маркировкой F18/22233 и 6600-E163 A00, запустили технику и проверили работу заднего оборудования.")}</p>
            <Link href={localizedHref("/cases/hidromek-102b-zamena-gidroraspredelitelya-husco-c16e303/")} className="inline-flex min-h-12 items-center rounded bg-[#FFC000] px-5 py-3 font-bold text-black">{tr("Посмотреть кейс и карточку")}</Link>
          </div>
        </div>
      </section>
      <section className="border-b border-white/10 bg-[#101010] py-10">
        <div className="container mx-auto grid items-center gap-6 px-4 md:grid-cols-[220px_1fr]">
          <img src="/media/shantui-sd32-engine/new-engine.webp" alt={tr("Новый комплектный двигатель Cummins NTA855 для Shantui SD32")} width={900} height={1600} loading="lazy" className="h-64 w-full rounded-lg object-contain" />
          <div>
            <p className="text-sm font-bold text-[#FFC000]">{tr("Поставка двигателя · монтаж · запуск")}</p>
            <h2 className="mt-3 text-3xl font-bold text-white">{tr("Shantui SD32: новый Cummins NTA855")}</h2>
            <p className="my-4 max-w-3xl text-gray-300">{tr("Комплектный двигатель с навесным оборудованием — 12 860 000 ₸ без монтажа. Перенесли гидротрансформатор со старого двигателя, установили новый и запустили бульдозер.")}</p>
            <Link href={localizedHref("/cases/shantui-sd32-postavka-dvigatelya-cummins-nta855/")} className="inline-flex min-h-12 items-center rounded bg-[#FFC000] px-5 py-3 font-bold text-black">{tr("Фото, видео и состав поставки")}</Link>
          </div>
        </div>
      </section>
      <section className="border-b border-white/10 bg-[#151515] py-10"><div className="container mx-auto grid items-center gap-6 px-4 md:grid-cols-[220px_1fr]"><img src="/media/cat-432e/cat-432e.jpg" alt={tr("CAT 432E из кейса продажи нового гидронасоса")} width={562} height={1280} loading="lazy" className="h-56 w-full rounded-lg object-contain" /><div><p className="text-sm font-bold text-[#FFC000]">{tr("Выполненная продажа запчасти")}</p><h2 className="mt-3 text-3xl font-bold text-white">{tr("CAT 432E: новый гидронасос 267-2755")}</h2><p className="my-4 text-gray-300">{tr("Продали новый основной насос. Клиент доволен покупкой. Цена — 1 230 000 ₸. Фото и видео из заказа.")}</p><Link href={localizedHref("/cases/cat-432e-postavka-gidronasosa-267-2755/")} className="inline-flex min-h-12 items-center rounded bg-[#FFC000] px-5 py-3 font-bold text-black">{tr("Посмотреть кейс и насос")}</Link></div></div></section>
      <section className="border-b border-white/10 bg-[#101010] py-10">
        <div className="container mx-auto grid items-center gap-6 px-4 md:grid-cols-[220px_1fr]">
          <img
            src="/catalog-assets/xcmg-803001730/xcmg-803001730-main.webp"
            alt={tr("Новый гидронасос XCMG 803001730 для буровой ГНБ")}
            width={1200}
            height={1200}
            loading="lazy"
            className="h-60 w-full rounded-lg bg-white object-contain"
          />
          <div>
            <p className="text-sm font-bold text-[#FFC000]">{tr("ГНБ · продажа · установка у клиента")}</p>
            <h2 className="mt-3 text-3xl font-bold text-white">{tr("XCMG XZ200: гидронасос 803001730")}</h2>
            <p className="my-4 max-w-3xl text-gray-300">
              {tr("Поставили новый насос за 1 350 000 ₸ и выполнили монтаж на буровой установке клиента. В кейсе — белые карточки товара, шильдик и три реальных видео.")}</p>
            <Link
              href={localizedHref("/cases/xcmg-xz200-ustanovka-gidronasosa-803001730/")}
              className="inline-flex min-h-12 items-center rounded bg-[#FFC000] px-5 py-3 font-bold text-black"
            >
              {tr("Посмотреть поставку и установку")}</Link>
          </div>
        </div>
      </section>

      <section className="py-7 border-b border-white/5 bg-[#0d0d0d]">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2 text-gray-500 mr-2">
              <Filter className="w-4 h-4" />
              <span className="text-xs uppercase font-bold tracking-wider">{tr("Фильтр")}</span>
            </div>
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
                  activeCategory === category.id
                    ? "bg-[#FFC000] text-black"
                    : "bg-[#171717] text-gray-400 border border-white/10 hover:text-white hover:border-white/20"
                }`}
              >
                {tr(category.label)}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            {filteredCases.map((item) => (
              <article
                key={item.id}
                className="bg-[#141414] border border-white/10 rounded-xl overflow-hidden hover:border-[#FFC000]/40 transition-colors"
              >
                <div className="p-6 md:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <span className="text-[#FFC000] text-xs font-bold uppercase tracking-wider border border-[#FFC000]/20 bg-[#FFC000]/5 px-3 py-1 rounded-full">
                      {tr(item.categoryLabel)}
                    </span>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Eye className="w-4 h-4 text-[#FFC000]" />
                      <span>{tr(item.views)} {" " + tr("просмотров")}</span>
                    </div>
                  </div>

                  <h2 className="font-bebas text-3xl md:text-4xl leading-tight mb-6">{tr(item.title)}</h2>

                  <div className="space-y-5">
                    <div>
                      <div className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1.5">{tr("Проблема")}</div>
                      <p className="text-gray-300 leading-relaxed">{tr(item.problem)}</p>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1.5">{tr("Что сделали")}</div>
                      <p className="text-gray-300 leading-relaxed">{tr(item.work)}</p>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1.5">{tr("Результат")}</div>
                      <div className="flex gap-2.5 text-white leading-relaxed">
                        <CheckCircle2 className="w-5 h-5 text-[#FFC000] shrink-0 mt-0.5" />
                        <span>{tr(item.result)}</span>
                      </div>
                    </div>
                  </div>

                  {item.note && (
                    <div className="mt-6 p-4 bg-white/[0.03] border border-white/10 rounded-lg text-sm text-gray-400">
                      {tr(item.note)}
                    </div>
                  )}

                  <div className={`grid grid-cols-1 ${item.casePath ? "sm:grid-cols-3" : "sm:grid-cols-2"} gap-3 mt-7`}>
                    {item.casePath && (
                      <Link href={localizedHref(item.casePath)}>
                        <Button className="w-full h-12 bg-white/5 border border-white/15 text-white hover:border-[#FFC000] hover:text-[#FFC000]">
                          <FileText className="w-4 h-4 mr-2" />
                          {tr("Разбор кейса")}</Button>
                      </Link>
                    )}
                    <a href={localizedHref(item.videoUrl)} target="_blank" rel="noopener noreferrer">
                      <Button className="w-full h-12 bg-[#FFC000] hover:bg-[#eab000] text-black font-bold">
                        <PlayCircle className="w-5 h-5 mr-2" />
                        {tr("Смотреть видео")}<ExternalLink className="w-4 h-4 ml-2" />
                      </Button>
                    </a>
                    <Link href={localizedHref("/contacts")}>
                      <Button className="w-full h-12 bg-transparent border border-white/20 text-white hover:border-[#FFC000] hover:text-[#FFC000]">
                        {tr("Рассчитать выезд")}</Button>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#111] border-y border-white/10">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-bebas text-4xl md:text-5xl mb-4">
              {tr("Похожая неисправность на вашей технике?")}</h2>
            <p className="text-gray-400 text-lg mb-3">
              {tr("Выездная диагностика сложных неисправностей спецтехники — платная.") + " "}<strong className="text-white">{tr("Стоимость согласуем до выезда")}</strong>.
            </p>
            <p className="text-gray-500 mb-8">
              {tr("Точная стоимость зависит от местоположения, модели техники и характера неисправности. Ремонт и запчасти рассчитываются отдельно после диагностики.")}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href={localizedHref("/contacts")}>
                <Button className="bg-[#FFC000] hover:bg-[#eab000] text-black px-8 h-12 font-bold">
                  {tr("Отправить данные техники")}</Button>
              </Link>
              <a href="tel:+77714177925">
                <Button className="bg-transparent border border-white/20 hover:border-[#FFC000] text-white px-8 h-12">
                  <Phone className="w-5 h-5 mr-2 text-[#FFC000]" />
                  +7 (771) 417-79-25
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

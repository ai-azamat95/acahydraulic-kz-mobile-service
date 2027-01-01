import { Link } from "wouter";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { SEO } from "@/components/SEO";
import { buildCaseWhatsAppUrl, caseCatalogHref, trackCaseContactIntent } from "@/lib/caseConversion";
import { shantuiEngineOffer } from "@/data/shantuiEngineOffer";

const casePath = shantuiEngineOffer.casePath;
const caseTitle = "Двигатель Shantui SD32 Cummins NTA855: поставка и установка";
const caseDescription = "Реальная продажа двигателя Cummins NTA855 для Shantui SD32: поставили в сборе с навесным оборудованием, установили и запустили бульдозер. Фото и видео ACA Hydraulic.";
const enginePath = "/parts/engines-complete";
const engineProductPath = "/parts/engines-complete/shantui-sd32-cummins-nta855-c360s10";
const mediaRoot = "/media/shantui-sd32-engine";
const whatsappHref = buildCaseWhatsAppUrl({
  caseTitle,
  casePath,
  requestText: "Здравствуйте! Посмотрел кейс ACA Hydraulic по поставке и установке Cummins NTA855 на Shantui SD32. Нужен расчёт двигателя в сборе.\nМарка и модель моей техники: \nПолный индекс двигателя: \nСерийный номер: \nГород: \nНужен монтаж и запуск: да / нет\nФото шильдика пришлю следующим сообщением.",
});

const faq = [
  { question: "ACA Hydraulic только поставила двигатель или выполнила установку?", answer: "В этом заказе мы продали и поставили новый двигатель Cummins серии NTA855 в сборе с навесным оборудованием, перенесли гидротрансформатор со старого двигателя, установили двигатель на Shantui SD32 и запустили бульдозер. На странице опубликованы реальные фото и видео этой работы." },
  { question: "Что вошло в цену 12 860 000 ₸?", answer: "Это стоимость нового комплектного двигателя с навесным оборудованием в данном выполненном заказе. Монтаж в цену не входил." },
  { question: "Что перенесли со старого двигателя?", answer: "Со старого двигателя на новый перенесли гидротрансформатор. Остальная согласованная комплектация поставлялась вместе с двигателем." },
  { question: "Как заказать такой двигатель для другой машины?", answer: "Нужны модель техники, полный индекс и серийный номер двигателя, фото шильдика, город и требуемый срок. Совместимость нельзя подтверждать только по базовой серии NTA855." },
  { question: "Какая гарантия действует?", answer: "Для нового заказа срок и условия гарантии на двигатель и монтаж фиксируются в договоре после подтверждения комплектации и состава работ." },
  { question: "Можно ли заказать Cummins NTA855 для Shantui SD32 с монтажом?", answer: "Да, запрос можно направить на двигатель в сборе, поставку, монтаж и запуск. До оплаты сверяем полный индекс, серийный номер, шильдик техники и комплектацию. Стоимость двигателя и состав работ согласуем отдельно; наличие и условия конкретного предложения указаны в карточке товара." },
];

export default function ShantuiSD32EngineSupply() {
  const enginePartsCatalogPath = caseCatalogHref("/catalog/category/engine-fuel/", "shantui-sd32-engine");
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      <SEO
        title={caseTitle}
        description={caseDescription}
        keywords="двигатель Cummins NTA855 Shantui SD32, купить двигатель Shantui SD32, двигатель в сборе спецтехника Казахстан, установка двигателя бульдозера"
        canonical={casePath}
        ogImage={`${mediaRoot}/og.webp`}
        pageType="article"
        publishedDate="2026-09-25"
        modifiedDate="2026-10-03"
        breadcrumbs={[{ name: "Кейсы", url: "/cases/" }, { name: "Двигатель Shantui SD32", url: casePath }]}
        faq={faq}
        schema={{
          "@context": "https://schema.org",
          "@type": "VideoObject",
          "@id": `https://acahydraulic.kz${casePath}/#installation-video`,
          name: "Установка двигателя Cummins NTA855 на Shantui SD32",
          description: "Реальные кадры поставки и установки комплектного двигателя на бульдозер Shantui SD32.",
          thumbnailUrl: [`https://acahydraulic.kz${mediaRoot}/installation.webp`],
          contentUrl: `https://acahydraulic.kz${mediaRoot}/installation.mp4`,
          uploadDate: "2026-09-25T00:00:00+05:00",
          duration: "PT48S",
          inLanguage: "ru",
          isPartOf: { "@id": `https://acahydraulic.kz${casePath}/#article` },
        }}
      />

      <section className="border-b border-white/10 bg-[#101010]">
        <div className="container mx-auto max-w-6xl px-4 py-10 md:py-16">
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm"><Link href="/cases/" className="font-bold text-[#FFC000] underline">Все кейсы</Link><Link href={`${engineProductPath}/`} className="text-gray-200 underline">Карточка двигателя NTA855</Link></nav>
          <div className="mt-8 grid items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-wider text-[#FFC000]">Выполненный заказ · поставка и установка</p>
              <h1 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">Двигатель Cummins NTA855 для Shantui SD32: продали, установили и запустили</h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-gray-200 drop-shadow-lg">Для бульдозера поставили новый комплектный двигатель Cummins серии NTA855 с навесным оборудованием. Гидротрансформатор перенесли со старого двигателя, двигатель установили и бульдозер запустили.</p>
              <a href="#case-installation-video" className="mt-5 inline-flex min-h-11 items-center rounded border border-[#FFC000] px-5 py-2 font-bold text-[#FFC000] hover:bg-[#FFC000] hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC000] focus-visible:ring-offset-2 focus-visible:ring-offset-black">Посмотреть видео установки двигателя</a>
              <div className="mt-7 max-w-xl rounded-xl border border-[#FFC000]/40 bg-black/65 p-6">
                <p className="text-sm text-gray-300">Стоимость двигателя в этом заказе</p>
                <p className="mt-2 text-4xl font-bold text-[#FFC000]">12 860 000 ₸</p>
                <p className="mt-3 leading-6 text-gray-200">Новый комплектный двигатель с навесным оборудованием.</p>
                <p className="mt-3 text-sm leading-6 text-gray-300">Монтаж не входил в указанную цену. Это цена конкретной завершённой поставки, а не действующий универсальный прайс.</p>
              </div>
            </div>
            <figure className="order-first overflow-hidden rounded-xl border border-white/10 bg-black lg:order-last">
              <img
                src={`${mediaRoot}/installation.webp`}
                alt="Реальная установка двигателя Cummins NTA855 на бульдозер Shantui SD32"
                width={900}
                height={1600}
                fetchPriority="high"
                className="h-64 w-full object-cover object-center sm:h-[440px] lg:h-[620px]"
              />
              <figcaption className="px-4 py-3 text-sm text-gray-300">Фото монтажа из этого заказа. Видео установки — ниже.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <div className="container mx-auto max-w-6xl px-4 pb-10 md:pb-16">
        <section className="mt-8 grid items-center gap-5 rounded-xl border border-white/10 bg-[#141414] p-5 sm:grid-cols-[180px_1fr]">
          <img src={`${mediaRoot}/new-engine.webp`} alt="Реальный комплектный двигатель Cummins NTA855 из поставки для Shantui SD32" width={900} height={1600} className="h-44 w-full rounded-lg object-cover" />
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-[#FFC000]">Реальный двигатель из кейса</p>
            <h2 className="mt-2 text-2xl font-bold">Комплектный Cummins NTA855 перед установкой</h2>
            <p className="mt-3 leading-relaxed text-gray-300">На материалах поставки подтверждается серия NTA855. Полное исполнение каждого нового заказа сверяем по шильдику, серийному номеру и комплектации до оплаты.</p>
          </div>
        </section>

        <section className="mt-10 rounded-xl border border-white/10 bg-[#141414] p-6 md:p-8" aria-labelledby="case-result-title">
          <p className="text-sm font-bold uppercase tracking-wider text-[#FFC000]">Результат выполненного заказа</p>
          <h2 id="case-result-title" className="mt-3 text-2xl font-extrabold leading-tight md:text-3xl">Новый двигатель установлен — бульдозер Shantui SD32 запущен</h2>
          <p className="mt-4 max-w-4xl leading-relaxed text-gray-300">ACA Hydraulic выполнила продажу и поставку двигателя Cummins NTA855 в сборе, перенос гидротрансформатора, монтаж и запуск. Реальные материалы ниже показывают двигатель до установки, старый двигатель, переносимый узел и процесс монтажа. Это завершённый заказ, а не изображение из каталога поставщика.</p>
          <p className="mt-4 max-w-4xl leading-relaxed text-gray-300">Если вы подбираете двигатель для Shantui SD32, этот кейс показывает опыт поставки и установки. Для нового заказа отдельно проверяем точное исполнение, навесное оборудование и совместимость по шильдикам; базовое обозначение NTA855 не заменяет такую проверку.</p>
          <Link href={`${engineProductPath}/`} className="mt-5 inline-flex min-h-11 items-center font-bold text-[#FFC000] underline underline-offset-4">Cummins NTA855-C360S10 для Shantui SD32 — актуальная цена и условия заказа</Link>
        </section>

        <section className="mt-14 grid gap-5 md:grid-cols-3">
          {[
            ["1. Поставка", "Новый двигатель в сборе поступил с согласованным навесным оборудованием."],
            ["2. Перенос узла", "Гидротрансформатор сняли со старого двигателя и перенесли на новый."],
            ["3. Монтаж и результат", "Двигатель установили на Shantui SD32, после сборки бульдозер запустили."],
          ].map(([title, text]) => <article key={title} className="rounded-xl border border-white/10 bg-[#141414] p-6"><CheckCircle2 className="h-6 w-6 text-[#FFC000]" aria-hidden="true" /><h2 className="mt-4 text-2xl font-bold">{title}</h2><p className="mt-3 leading-relaxed text-gray-400">{text}</p></article>)}
        </section>

        <section className="mt-14 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-bebas text-4xl md:text-5xl">Новый двигатель и подготовка</h2>
            <video controls playsInline preload="none" poster={`${mediaRoot}/new-engine.webp`} className="mt-5 aspect-[9/16] max-h-[680px] w-full rounded-xl bg-black object-contain">
              <source src={`${mediaRoot}/walkaround.mp4`} type="video/mp4" />
            </video>
            <p className="mt-3 text-sm text-gray-400">Реальные кадры двигателя перед установкой, 21 секунда.</p>
          </div>
          <div id="case-installation-video" className="scroll-mt-20">
            <h2 className="font-bebas text-4xl md:text-5xl">Установка на Shantui SD32</h2>
            <video controls playsInline preload="none" poster={`${mediaRoot}/installation.webp`} className="mt-5 aspect-[9/16] max-h-[680px] w-full rounded-xl bg-black object-contain">
              <source src={`${mediaRoot}/installation.mp4`} type="video/mp4" />
            </video>
            <p className="mt-3 text-sm text-gray-400">Монтаж двигателя на бульдозер, 48 секунд. Видео не запускается автоматически.</p>
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-bebas text-4xl md:text-5xl">Детали выполненной работы</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            <figure><img src={`${mediaRoot}/old-engine.webp`} alt="Старый двигатель Shantui SD32 перед заменой" width={1280} height={960} loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" /><figcaption className="mt-3 text-sm text-gray-400">Старый двигатель перед заменой.</figcaption></figure>
            <figure><img src={`${mediaRoot}/torque-converter.webp`} alt="Гидротрансформатор Shantui SD32, перенесённый на новый двигатель" width={900} height={1600} loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" /><figcaption className="mt-3 text-sm text-gray-400">Гидротрансформатор перенесли со старого двигателя.</figcaption></figure>
            <figure><img src={`${mediaRoot}/installation.webp`} alt="Установка двигателя Cummins NTA855 на Shantui SD32" width={900} height={1600} loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" /><figcaption className="mt-3 text-sm text-gray-400">Двигатель устанавливают на бульдозер.</figcaption></figure>
          </div>
        </section>

        <section className="mt-14 grid gap-8 border-y border-white/10 py-10 lg:grid-cols-[1fr_0.8fr]">
          <div>
            <h2 className="font-bebas text-4xl md:text-5xl">Что нужно для точного расчёта</h2>
            <ol className="mt-6 list-decimal space-y-3 pl-5 leading-relaxed text-gray-300"><li>Марка, модель и серийный номер техники.</li><li>Полный индекс и серийный номер двигателя, фото всех шильдиков.</li><li>Фото двигателя со стороны навесного оборудования и подключений.</li><li>Город поставки, количество, желаемый срок.</li><li>Нужны ли демонтаж старого двигателя, перенос узлов, монтаж и запуск.</li></ol>
            <p className="mt-5 text-sm leading-6 text-gray-400">Базовой маркировки NTA855 недостаточно для подтверждения совместимости. Конкретное исполнение, комплектацию, срок и гарантию фиксируем до оплаты.</p>
          </div>
          <aside className="rounded-xl border border-[#FFC000]/30 bg-[#151515] p-7">
            <h2 className="text-2xl font-bold">Нужен двигатель для вашей техники?</h2>
            <p className="mt-4 leading-relaxed text-gray-400">Отправьте шильдик и данные машины. Подготовим расчёт двигателя, доставки и установки отдельными строками.</p>
            <a href={whatsappHref} data-aca-contact-managed="react" target="_blank" rel="noopener noreferrer" onClick={() => trackCaseContactIntent({ caseId: "shantui-sd32-engine", caseModel: "Shantui SD32", requestType: "complete-engine" })} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded bg-[#FFC000] px-5 py-3 text-center font-bold text-black"><MessageCircle className="h-5 w-5" aria-hidden="true" />Получить расчёт</a>
            <a href="tel:+77714177925" className="mt-4 block text-center font-bold text-[#FFC000]">+7 (771) 417-79-25</a>
          </aside>
        </section>

        <section className="mt-12"><h2 className="font-bebas text-4xl md:text-5xl">Вопросы по кейсу</h2><div className="mt-5 divide-y divide-white/10">{faq.map(item => <details key={item.question} className="py-5"><summary className="cursor-pointer text-lg font-bold">{item.question}</summary><p className="mt-4 leading-relaxed text-gray-300">{item.answer}</p></details>)}</div></section>
        <section className="mt-12 rounded-xl bg-[#151515] p-7 md:p-9"><h2 className="text-3xl font-bold">Поставка двигателя под договор</h2><p className="mt-4 max-w-3xl leading-relaxed text-gray-300">Согласуем точное исполнение, комплектацию, стоимость, логистику, монтаж и гарантийные условия. Историческая цена этого кейса используется только как подтверждение опыта поставки.</p><div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-[#FFC000] underline"><Link href={`${engineProductPath}/`}>Карточка двигателя NTA855-C360S10</Link><Link href={`${enginePath}/`}>Новые двигатели в сборе</Link><Link href={enginePartsCatalogPath}>Запчасти двигателя</Link><Link href="/services/bulldozer-repair/">Сервис бульдозеров</Link></div></section>
      </div>
    </main>
  );
}

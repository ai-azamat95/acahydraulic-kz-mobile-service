import React from "react";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { Calendar, Clock, ArrowLeft, Phone, MessageCircle, CheckCircle } from "lucide-react";

import catPumpArticle from "@shared/cat-pump-repair-article.json";

const articlePath = `/blog/${catPumpArticle.slug}/`;
const articleUrl = `https://acahydraulic.kz${articlePath}`;
const formatDate = (date: string) => date.split("-").reverse().join(".");
const faq = [
  {
    question: "Сколько стоит ремонт гидронасоса CAT?",
    answer: "Диагностика платная, стоимость согласуем до выезда. После дефектовки отдельно рассчитываем работы и запчасти. Стендовые испытания включаем в смету только при необходимости и по согласованию.",
  },
  {
    question: "От чего зависит срок ремонта?",
    answer: "Срок зависит от исполнения насоса, объёма работ и поставки запчастей. Согласуем его после диагностики и дефектовки.",
  },
];
const whatsAppHref = `https://wa.me/77714177925?text=${encodeURIComponent(
  `Здравствуйте! Нужна консультация по гидронасосу CAT. Модель техники: __. Город: __. Симптомы или артикул: __. Могу приложить фото шильдика.\n${articleUrl}`,
)}`;

export default function RemonGidronasosaCat() {
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${articleUrl}#article`,
    headline: catPumpArticle.title,
    description: catPumpArticle.description,
    datePublished: catPumpArticle.publishedDate,
    dateModified: catPumpArticle.modifiedDate,
    author: { "@id": "https://acahydraulic.kz/#business" },
    publisher: { "@id": "https://acahydraulic.kz/#business" },
    mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
    image: `https://acahydraulic.kz${catPumpArticle.image}`,
    inLanguage: "ru-KZ",
    articleSection: "Ремонт CAT",
    keywords:
      "ремонт гидронасоса CAT, ремонт гидронасоса Caterpillar, CAT 320 гидронасос, ремонт гидравлики CAT Астана",
  };

  return (
    <div className="min-h-screen bg-[#111111] text-white font-roboto pt-20">
      <SEO
        title={catPumpArticle.title}
        description={catPumpArticle.description}
        canonical={articlePath}
        ogImage={catPumpArticle.image}
        ogImageWidth={null}
        ogImageHeight={null}
        breadcrumbs={[
          { name: "Блог", url: "/blog/" },
          { name: "Ремонт гидронасоса CAT", url: articlePath },
        ]}
        schema={articleSchema}
        faq={faq}
      />

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-sm border-b border-white/10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer">
              <div className="flex gap-[3px] h-[28px]">
                <div className="w-[10px] h-full bg-[#FFC000]"></div>
                <div className="flex flex-col justify-between h-full">
                  <div className="w-[10px] h-[12.5px] bg-[#FFC000]"></div>
                  <div className="w-[10px] h-[12.5px] bg-[#FFC000]"></div>
                </div>
              </div>
              <div className="flex flex-col justify-center">
                <span className="font-sans font-bold text-[18px] text-white leading-none tracking-wide">ACA</span>
                <span className="font-sans font-medium text-[11px] text-white leading-none tracking-wider mt-[2px]">HYDRAULIC</span>
              </div>
            </div>
          </Link>
          <a
            href="tel:+77714177925"
            className="hidden md:flex items-center gap-2 bg-[#1a1a1a] px-4 py-2 rounded border border-white/10 hover:border-[#FFC000]/50 transition-colors"
          >
            <Phone className="w-4 h-4 text-[#FFC000]" />
            <span className="text-[#FFC000] font-bold font-bebas text-lg">+7 (771) 417-79-25</span>
          </a>
        </div>
      </header>

      {/* Article */}
      <article className="max-w-3xl mx-auto px-4 py-12">
        {/* Back link */}
        <Link href="/blog/">
          <span className="inline-flex items-center gap-2 text-gray-400 hover:text-[#FFC000] transition-colors mb-8 cursor-pointer text-sm">
            <ArrowLeft size={16} />
            Назад в блог
          </span>
        </Link>

        {/* Category & meta */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mb-4">
          <span className="bg-[#FFC000]/10 border border-[#FFC000]/20 text-[#FFC000] px-3 py-1 rounded font-bold uppercase tracking-wider">
            Ремонт CAT
          </span>
          <span className="flex items-center gap-1">
            <Calendar size={12} />
            <time dateTime={catPumpArticle.publishedDate}>{formatDate(catPumpArticle.publishedDate)}</time>
          </span>
          <span className="flex items-center gap-1">
            <Clock size={12} />
            {catPumpArticle.readTime} чтения
          </span>
          <span>Обновлено <time dateTime={catPumpArticle.modifiedDate}>{formatDate(catPumpArticle.modifiedDate)}</time></span>
        </div>

        <h1 className="font-bebas text-4xl md:text-5xl mb-6 leading-tight">
          {catPumpArticle.title}
        </h1>

        <p className="text-gray-300 text-lg mb-8 leading-relaxed">
          Если экскаватор CAT теряет скорость после прогрева или не тянет под нагрузкой, не спешите менять насос. Причина может быть в управлении или другом узле гидросистемы. Ниже разберём, с чего начать диагностику, как рассчитывают ремонт и что проверить перед покупкой замены.
        </p>

        <nav aria-label="Ремонт или подбор насоса" className="mb-8 flex flex-wrap gap-3">
          <Link href="/services/hydraulic-pumps/" className="inline-flex min-h-11 items-center rounded border border-[#FFC000]/40 px-4 text-[#FFC000] underline underline-offset-4">
            Диагностика и ремонт насоса
          </Link>
          <Link href="/catalog/category/hydraulic-pumps/" className="inline-flex min-h-11 items-center rounded border border-white/20 px-4 text-gray-200 underline underline-offset-4">
            Подобрать насос на замену
          </Link>
        </nav>

        <img
          src={catPumpArticle.image}
          alt="Гидравлический узел спецтехники"
          className="w-full rounded-lg mb-10 object-cover h-64"
          loading="lazy"
        />

        <h2 className="font-bebas text-3xl text-[#FFC000] mb-4">Признаки неисправности гидронасоса CAT</h2>
        <p className="text-gray-300 mb-4 leading-relaxed">
          Эти симптомы помогают определить, с чего начать проверку. По одному признаку нельзя сказать, что неисправен сам насос:
        </p>
        <ul className="space-y-3 mb-8">
          {[
            "Медленная работа стрелы, рукояти или ковша — снизилась скорость операций",
            "Посторонний шум (вой, скрежет) при работе гидравлики",
            "Гидравлическое масло перегревается относительно нормы для этой машины",
            "Давление ниже нормы в проверяемом режиме",
            "Утечка масла из корпуса насоса",
            "Вибрация при работе под нагрузкой",
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-gray-300">
              <CheckCircle className="w-5 h-5 text-[#FFC000] flex-shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <h2 className="font-bebas text-3xl text-[#FFC000] mb-4">По каким моделям CAT можно обратиться</h2>
        <p className="text-gray-300 mb-4 leading-relaxed">
          Возможность ремонта или подбора замены уточняем по модели техники и шильдику насоса. Например, можно обратиться по следующим сериям:
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
          {["CAT 320 / 320D / 320GC", "CAT 323 / 323D", "CAT 330 / 330D / 330GC", "CAT 336 / 336E", "CAT 349 / 349F", "CAT 390 / 395"].map((model) => (
            <div key={model} className="bg-[#1a1a1a] border border-white/10 rounded p-3 text-sm text-gray-300 text-center">
              {model}
            </div>
          ))}
        </div>

        <h2 className="font-bebas text-3xl text-[#FFC000] mb-4">Процесс ремонта гидронасоса CAT</h2>
        <div className="space-y-6 mb-8">
          {[
            {
              step: "01",
              title: "Диагностика",
              desc: "Начинаем с проверки работы гидросистемы на машине. Если для определения причины нужен демонтаж насоса или испытание на стенде, отдельно согласуем объём проверки.",
            },
            {
              step: "02",
              title: "Дефектовка",
              desc: "Если нужна разборка, осматриваем рабочие поверхности и проверяем состояние деталей. По результатам составляем перечень работ и деталей.",
            },
            {
              step: "03",
              title: "Ремонт",
              desc: "Согласуем, какие детали менять, и сравниваем смету ремонта со стоимостью подходящей замены, если узел невыгодно восстанавливать.",
            },
            {
              step: "04",
              title: "Проверка после ремонта",
              desc: "Способ проверки подбираем по модели и характеру ремонта. Если нужны стендовые испытания, заранее согласуем их параметры, стоимость и состав отчёта.",
            },
          ].map((item) => (
            <div key={item.step} className="flex gap-4 bg-[#1a1a1a] border border-white/10 rounded-lg p-5">
              <span className="font-bebas text-3xl text-[#FFC000] flex-shrink-0">{item.step}</span>
              <div>
                <h3 className="font-bebas text-xl mb-1">{item.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <section className="mb-8" aria-labelledby="cat-pump-estimate">
          <h2 id="cat-pump-estimate" className="font-bebas text-3xl text-[#FFC000] mb-4">Как рассчитывается стоимость ремонта</h2>
          <ul className="list-disc space-y-2 pl-5 text-gray-300">
            <li>Диагностика платная, стоимость согласуем до выезда.</li>
            <li>После дефектовки отдельно рассчитываем ремонт и запчасти.</li>
            <li>Выезд, демонтаж, монтаж и стендовые испытания включаем в смету по согласованному объёму.</li>
          </ul>
        </section>

        <section className="mb-8" aria-labelledby="cat-pump-case">
          <h2 id="cat-pump-case" className="font-bebas text-3xl text-[#FFC000] mb-4">Пример: CAT 325C глох под нагрузкой</h2>
          <p className="mb-3 text-gray-300">На CAT 325C проверили гидравлику и электропроводку. В кейсе показано, почему проверка всей системы важна до решения о замене насоса.</p>
          <Link href="/cases/cat-325c-glokhnet-pod-nagruzkoy/" className="inline-flex min-h-11 items-center text-[#FFC000] underline underline-offset-4">Посмотреть диагностику и результат на видео</Link>
        </section>

        <section className="mb-10" aria-labelledby="cat-pump-faq">
          <h2 id="cat-pump-faq" className="font-bebas text-3xl text-[#FFC000] mb-4">Частые вопросы</h2>
          {faq.map(({ question, answer }) => (
            <div key={question} className="mb-4">
              <h3 className="mb-1 font-semibold">{question}</h3>
              <p className="text-gray-300">{answer}</p>
            </div>
          ))}
        </section>

        {/* Internal links */}
        <div className="border-t border-white/10 pt-8 mb-8">
          <h3 className="font-bebas text-2xl mb-4">Связанные услуги</h3>
          <div className="flex flex-wrap gap-3">
            <Link href="/services/hydraulic-pumps">
              <span className="inline-block px-4 py-2 bg-[#1a1a1a] border border-white/10 rounded text-sm text-gray-300 hover:border-[#FFC000]/50 hover:text-[#FFC000] transition-colors cursor-pointer">
                Ремонт гидронасосов
              </span>
            </Link>
            <Link href="/services/excavator-repair">
              <span className="inline-block px-4 py-2 bg-[#1a1a1a] border border-white/10 rounded text-sm text-gray-300 hover:border-[#FFC000]/50 hover:text-[#FFC000] transition-colors cursor-pointer">
                Ремонт экскаваторов CAT
              </span>
            </Link>
            <Link href="/services/mobile-repair">
              <span className="inline-block px-4 py-2 bg-[#1a1a1a] border border-white/10 rounded text-sm text-gray-300 hover:border-[#FFC000]/50 hover:text-[#FFC000] transition-colors cursor-pointer">
                Выездной ремонт
              </span>
            </Link>
            <Link href="/catalog/category/hydraulic-pumps/">
              <span className="inline-block px-4 py-2 bg-[#1a1a1a] border border-white/10 rounded text-sm text-gray-300 hover:border-[#FFC000]/50 hover:text-[#FFC000] transition-colors cursor-pointer">
                Гидронасосы CAT и других марок
              </span>
            </Link>
            <Link href="/catalog/brand/caterpillar/">
              <span className="inline-block px-4 py-2 bg-[#1a1a1a] border border-white/10 rounded text-sm text-gray-300 hover:border-[#FFC000]/50 hover:text-[#FFC000] transition-colors cursor-pointer">
                Запчасти Caterpillar по номеру
              </span>
            </Link>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-[#1a1a1a] border border-[#FFC000]/30 rounded-xl p-8 text-center">
          <h3 className="font-bebas text-3xl mb-3">
            Нужен ремонт гидронасоса <span className="text-[#FFC000]">CAT?</span>
          </h3>
          <p className="text-gray-400 mb-6 text-sm">
            Диагностика спецтехники платная, стоимость согласуем до выезда. Ремонт, запчасти и расходы на выезд — отдельно.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={whatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20BD5A] text-white font-bebas text-lg px-6 py-3 rounded transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              Отправить данные в WhatsApp
            </a>
            <a
              href="tel:+77714177925"
              className="flex items-center justify-center gap-2 bg-[#FFC000] hover:bg-[#E6AC00] text-black font-bebas text-lg px-6 py-3 rounded transition-colors"
            >
              <Phone className="w-5 h-5" />
              +7 (771) 417-79-25
            </a>
          </div>
        </div>
      </article>
    </div>
  );
}

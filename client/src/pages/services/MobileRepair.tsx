import {tr,localizedHref} from '@/lib/mainText';
import ACALandingVisual from "@/components/ACALandingVisual";
import RepairEvidence from "@/components/RepairEvidence";
import PumpCaseTeaser from "@/components/PumpCaseTeaser";
import CaseImage from "@/components/CaseImage";
import { Button } from "@/components/ui/button";
import { Phone, CheckCircle2, Wrench, Truck, Clock, FileText, ShieldCheck, HardHat, ArrowRight } from "lucide-react";
import { Link } from "@/components/MainLink";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { SEO } from "@/components/SEO";
import B2BLeadForm from "@/components/B2BLeadForm";

import serviceContent from "../../../../shared/service-content.json";
import ServiceDetails, { ServiceFAQ } from "@/components/ServiceDetails";
const content = serviceContent["/services/mobile-repair"];

export default function MobileRepair() {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <>
      <SEO
        title={tr(content.title)}
        description={tr(content.description)}
        faq={content.faq}
        keywords="выездной ремонт гидравлики, мобильный сервис спецтехники, ремонт гидравлики на объекте, ремонт экскаватора на объекте, аварийный ремонт гидравлики"
        canonical="/services/mobile-repair"
        breadcrumbs={[
          { name: "Услуги", url: "/services" },
          { name: "Выездной ремонт гидравлики", url: "/services/mobile-repair" },
        ]}
        serviceSchema={{
          serviceName: "Выездной ремонт гидравлики спецтехники",
          serviceDescription: content.description,
          serviceUrl: "/services/mobile-repair",
          areaServed: ["Астана", "Казахстан"],
        }}
      />
      <div className="aca-mobile-repair-visual min-h-screen bg-[#111111] text-white pt-2 md:pt-4">
      {/* Breadcrumbs */}
      <div className="container mx-auto px-4 py-4 text-sm text-gray-500">
        <Link href={localizedHref("/")} className="hover:text-[#FFC000]">{tr("Главная")}</Link>
        <span className="mx-2">/</span>
        <Link href={localizedHref("/services")} className="hover:text-[#FFC000]">{tr("Услуги")}</Link>
        <span className="mx-2">/</span>
        <span className="text-white">{tr("Выездной ремонт гидравлики")}</span>
      </div>

      {/* Hero Section - B2B Focused */}
      <section className="border-b border-white/10 pb-5 md:pb-9">
        <div className="container mx-auto px-4">
          <ACALandingVisual variant="repair">
            <div className="mb-3 flex flex-wrap items-center gap-3 md:mb-6">
              <img src="/images/home/aca-hydraulic-reference.svg" alt="ACA Hydraulic" className="w-24 md:w-28" />
              <span className="inline-flex items-center gap-2 rounded border border-[#FFC000]/20 bg-[#151515]/75 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#FFC000] md:text-xs">
                <Truck size={14} aria-hidden="true" /> {" " + tr("Для юридических лиц")}</span>
            </div>
            <h1 className="font-bebas font-bold text-4xl md:text-6xl leading-[0.95] mb-3 md:mb-6 uppercase">
              {tr("Выездной ремонт гидравлики") + " "}<br/>
              <span className="text-[#FFC000]">{tr("по Казахстану")}</span>
            </h1>
            <p className="text-sm md:text-lg text-gray-200 mb-4 md:mb-7 max-w-2xl leading-relaxed">
              {tr("Дилерский центр и офис в Астане. Выезжаем на объекты по Казахстану по согласованию: диагностируем неисправность, согласуем ремонт, выполняем работы и проверяем затронутые функции после сборки. Работаем с предприятиями по договору. Возможность ремонта на месте уточняем по результатам проверки.")}</p>

            <div className="flex flex-wrap gap-2 md:gap-3">
              <Button
                onClick={() => setIsFormOpen(true)}
                className="bg-[#FFC000] hover:bg-[#E6AC00] text-black font-bold text-sm min-h-11 md:min-h-12 px-4 md:px-6 rounded"
              >
                {tr("Оставить заявку на выезд")}</Button>
              <a href="tel:+77714177925" className="flex min-h-11 items-center justify-center gap-2 px-4 bg-[#151515] border border-white/25 rounded hover:bg-white/10 transition-colors">
                <Phone className="text-[#FFC000]" />
                <span className="font-bebas text-lg tracking-wide">+7 (771) 417-79-25</span>
              </a>
            </div>
          </ACALandingVisual>
        </div>
      </section>

      <RepairEvidence service="mobile-repair" />
      <ServiceDetails content={content} />

      {/* Target Audience - Who is this for? */}
      <section className="py-16 bg-[#111]">
        <div className="container mx-auto px-4">
          <h2 className="font-bebas text-3xl md:text-4xl mb-10 uppercase">
            {tr("Услуга для") + " "}<span className="text-[#FFC000]">{tr("промышленных предприятий")}</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#1a1a1a] p-6 border border-white/5 rounded hover:border-[#FFC000]/30 transition-colors">
              <HardHat className="w-10 h-10 text-[#FFC000] mb-4" />
              <h3 className="font-bebas text-xl mb-2">{tr("Строительные компании")}</h3>
              <p className="text-gray-400 text-sm">{tr("Ремонт техники на строительных объектах. Возможность и время выезда при остановке машины согласуем по обращению.")}</p>
            </div>
            <div className="bg-[#1a1a1a] p-6 border border-white/5 rounded hover:border-[#FFC000]/30 transition-colors">
              <Wrench className="w-10 h-10 text-[#FFC000] mb-4" />
              <h3 className="font-bebas text-xl mb-2">{tr("Горнодобывающий сектор")}</h3>
              <p className="text-gray-400 text-sm">{tr("Обслуживание карьерных экскаваторов и буровых установок в удаленных локациях.")}</p>
            </div>
            <div className="bg-[#1a1a1a] p-6 border border-white/5 rounded hover:border-[#FFC000]/30 transition-colors">
              <Truck className="w-10 h-10 text-[#FFC000] mb-4" />
              <h3 className="font-bebas text-xl mb-2">{tr("Дорожно-строительные управления")}</h3>
              <p className="text-gray-400 text-sm">{tr("Плановое ТО и капитальный ремонт гидравлики автогрейдеров, катков и асфальтоукладчиков.")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Technical Process - Engineering Logic */}
      <section className="py-16 bg-[#0a0a0a] border-y border-white/5">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-12">
            <div className="md:w-1/3">
              <h2 className="font-bebas text-3xl md:text-4xl mb-6 uppercase sticky top-24">
                {tr("Как мы работаем:") + " "}<br/>
                <span className="text-[#FFC000]">{tr("Инженерный подход")}</span>
              </h2>
            </div>
            <div className="md:w-2/3 space-y-8">
              <div className="flex gap-6">
                <div className="flex-shrink-0 w-12 h-12 bg-[#1a1a1a] border border-[#FFC000]/20 rounded-full flex items-center justify-center text-[#FFC000] font-bebas text-xl">01</div>
                <div>
                  <h3 className="font-bebas text-2xl mb-2">{tr("Входная диагностика")}</h3>
                  <p className="text-gray-400">{tr("Инженер проводит замеры давления, потока (Flow-test) и температуры. Используем цифровые гидротестеры Parker. Локализуем неисправность без \"гадания\".")}</p>
                </div>
              </div>
              <div className="flex gap-6">
                <div className="flex-shrink-0 w-12 h-12 bg-[#1a1a1a] border border-[#FFC000]/20 rounded-full flex items-center justify-center text-[#FFC000] font-bebas text-xl">02</div>
                <div>
                  <h3 className="font-bebas text-2xl mb-2">{tr("Дефектовка и согласование")}</h3>
                  <p className="text-gray-400">{tr("Разбираем узел, составляем дефектовочную ведомость с фотоотчетом. Предоставляем смету с артикулами запчастей. Работаем только после подписания договора.")}</p>
                </div>
              </div>
              <div className="flex gap-6">
                <div className="flex-shrink-0 w-12 h-12 bg-[#1a1a1a] border border-[#FFC000]/20 rounded-full flex items-center justify-center text-[#FFC000] font-bebas text-xl">03</div>
                <div>
                  <h3 className="font-bebas text-2xl mb-2">{tr("Ремонт и монтаж")}</h3>
                  <p className="text-gray-400">{tr("Замена уплотнений, шлифовка, притирка или замена качающих узлов. Сборка с соблюдением моментов затяжки.")}</p>
                </div>
              </div>
              <div className="flex gap-6">
                <div className="flex-shrink-0 w-12 h-12 bg-[#1a1a1a] border border-[#FFC000]/20 rounded-full flex items-center justify-center text-[#FFC000] font-bebas text-xl">04</div>
                <div>
                  <h3 className="font-bebas text-2xl mb-2">{tr("Пусконаладка и испытания")}</h3>
                  <p className="text-gray-400">{tr("Настройка клапанов под рабочие параметры. Испытание под нагрузкой в реальных условиях. Сдача техники главному механику.")}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Us - B2B Benefits */}
      <section className="py-16 bg-[#111]">
        <div className="container mx-auto px-4">
          <h2 className="font-bebas text-3xl md:text-4xl mb-10 uppercase text-center">
            {tr("Почему с нами работают") + " "}<span className="text-[#FFC000]">{tr("крупные заказчики")}</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-[#1a1a1a] rounded border-l-2 border-[#FFC000]">
              <FileText className="w-8 h-8 text-[#FFC000] mb-4" />
              <h4 className="font-bold mb-2">{tr("Полный пакет документов")}</h4>
              <p className="text-sm text-gray-400">{tr("Договор и документы по заказу. Прозрачная бухгалтерия.")}</p>
            </div>
            <div className="p-6 bg-[#1a1a1a] rounded border-l-2 border-[#FFC000]">
              <Clock className="w-8 h-8 text-[#FFC000] mb-4" />
              <h4 className="font-bold mb-2">{tr("Скорость реакции")}</h4>
              <p className="text-sm text-gray-400">{tr("Время прибытия согласуем с учётом местонахождения техники.")}</p>
            </div>
            <div className="p-6 bg-[#1a1a1a] rounded border-l-2 border-[#FFC000]">
              <ShieldCheck className="w-8 h-8 text-[#FFC000] mb-4" />
              <h4 className="font-bold mb-2">{tr("Гарантия на работы")}</h4>
              <p className="text-sm text-gray-400">{tr("Срок и условия гарантии указываем в договоре.")}</p>
            </div>
            <div className="p-6 bg-[#1a1a1a] rounded border-l-2 border-[#FFC000]">
              <Truck className="w-8 h-8 text-[#FFC000] mb-4" />
              <h4 className="font-bold mb-2">{tr("Мобильная мастерская")}</h4>
              <p className="text-sm text-gray-400">{tr("Все необходимое оборудование всегда с собой в сервисном авто.")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Case Studies Placeholder */}
      <section className="py-16 bg-[#0a0a0a] border-t border-white/5">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-10">
            <h2 className="font-bebas text-3xl md:text-4xl uppercase">
              {tr("Выполненные") + " "}<span className="text-[#FFC000]">{tr("проекты")}</span>
            </h2>
            <Link href={localizedHref("/cases")} className="hidden md:flex items-center text-[#FFC000] hover:text-white transition-colors">
              {tr("Все кейсы") + " "}<ArrowRight size={16} className="ml-2" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-8">
            {/* Case 2 - Caterpillar 336 D2 */}
            <div className="group bg-[#1a1a1a] border border-white/5 hover:border-[#FFC000]/50 transition-all overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-2">
                {/* Image Gallery */}
                <div className="h-64 md:h-auto bg-gray-800 relative overflow-hidden">
                  <CaseImage src="/images/cases/cat-336/main.webp" alt="Caterpillar 336 D2" fetchPriority="high" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute top-4 left-4 bg-[#FFC000] text-black px-3 py-1 text-xs font-bold uppercase tracking-wider">{tr("Кейс")}</div>
                </div>

                {/* Content */}
                <div className="p-6 md:p-8 flex flex-col justify-center">
                  <h3 className="font-bebas text-3xl mb-4 group-hover:text-[#FFC000] transition-colors">
                    {tr("Ремонт экскаватора Caterpillar 336 D2")}</h3>

                  <div className="grid grid-cols-4 gap-2 mb-6">
                    <div className="aspect-square overflow-hidden rounded border border-white/10 cursor-pointer hover:border-[#FFC000] transition-colors">
                      <CaseImage src="/images/cases/cat-336/hydraulics.webp" alt={tr("Гидравлика")} fetchPriority="low" className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="aspect-square overflow-hidden rounded border border-white/10 cursor-pointer hover:border-[#FFC000] transition-colors">
                      <CaseImage src="/images/cases/cat-336/repair.webp" alt={tr("Ремонт")} fetchPriority="low" className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="aspect-square overflow-hidden rounded border border-white/10 cursor-pointer hover:border-[#FFC000] transition-colors">
                      <CaseImage src="/images/cases/cat-336/rear.webp" alt={tr("Вид сзади")} fetchPriority="low" className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="aspect-square overflow-hidden rounded border border-white/10 cursor-pointer hover:border-[#FFC000] transition-colors">
                      <CaseImage src="/images/cases/cat-336/side.webp" alt={tr("Вид сбоку")} fetchPriority="low" className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                    </div>
                  </div>

                  <div className="space-y-4 text-sm text-gray-300">
                    <div>
                      <span className="text-[#FFC000] font-bold uppercase text-xs tracking-wider block mb-1">{tr("Симптомы:")}</span>
                      <p>{tr("Потеря мощности, глохнет под нагрузкой. Запаздывание одной гусеницы. Отсутствие давления одного насоса.")}</p>
                    </div>

                    <div>
                      <span className="text-[#FFC000] font-bold uppercase text-xs tracking-wider block mb-1">{tr("Диагностика выявила:")}</span>
                      <ul className="list-disc list-inside space-y-1 text-gray-400">
                        <li>{tr("Проблемы в электроцепи и датчиках (давления, вентилятора, температуры, коленвала).")}</li>
                        <li>{tr("Неисправность серворегулятора (открутился поршень).")}</li>
                        <li>{tr("Разбито посадочное место в насосе.")}</li>
                      </ul>
                    </div>

                    <div>
                      <span className="text-[#FFC000] font-bold uppercase text-xs tracking-wider block mb-1">{tr("Выполненные работы:")}</span>
                      <ul className="list-disc list-inside space-y-1 text-gray-400">
                        <li>{tr("Восстановление электропроводки и замена датчиков.")}</li>
                        <li>{tr("Ремонт серворегуляторов.")}</li>
                        <li>{tr("Токарные работы по восстановлению посадочного места насоса (замена втулки).")}</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Case 1 - Hitachi 330 5G */}
            <div className="group bg-[#1a1a1a] border border-white/5 hover:border-[#FFC000]/50 transition-all overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-2">
                {/* Image Gallery */}
                <div className="h-64 md:h-auto bg-gray-800 relative overflow-hidden">
                  <CaseImage src="/images/cases/hitachi-330/main-new.webp" alt="Hitachi 330 5G" fetchPriority="low" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute top-4 left-4 bg-[#FFC000] text-black px-3 py-1 text-xs font-bold uppercase tracking-wider">{tr("Кейс")}</div>
                </div>

                {/* Content */}
                <div className="p-6 md:p-8 flex flex-col justify-center">
                  <h3 className="font-bebas text-3xl mb-4 group-hover:text-[#FFC000] transition-colors">
                    {tr("Ремонт гидросистемы Hitachi 330 5G")}</h3>

                  <div className="grid grid-cols-4 gap-2 mb-6">
                    <div className="aspect-square overflow-hidden rounded border border-white/10 cursor-pointer hover:border-[#FFC000] transition-colors">
                      <CaseImage src="/images/cases/hitachi-330/display.webp" alt={tr("Диагностика")} fetchPriority="low" className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="aspect-square overflow-hidden rounded border border-white/10 cursor-pointer hover:border-[#FFC000] transition-colors">
                      <CaseImage src="/images/cases/hitachi-330/repair1.webp" alt={tr("Ремонт насоса")} fetchPriority="low" className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="aspect-square overflow-hidden rounded border border-white/10 cursor-pointer hover:border-[#FFC000] transition-colors">
                      <CaseImage src="/images/cases/hitachi-330/parts.webp" alt={tr("Запчасти")} fetchPriority="low" className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="aspect-square overflow-hidden rounded border border-white/10 cursor-pointer hover:border-[#FFC000] transition-colors">
                      <CaseImage src="/images/cases/hitachi-330/repair1.webp" alt={tr("Процесс")} fetchPriority="low" className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                    </div>
                  </div>

                  <div className="space-y-4 text-sm text-gray-300">
                    <div>
                      <span className="text-[#FFC000] font-bold uppercase text-xs tracking-wider block mb-1">{tr("Симптомы:")}</span>
                      <p>{tr("При нагрузке глохнет двигатель. Одна гусеница забегает вперед. Стрела поднимается рывками.")}</p>
                    </div>

                    <div>
                      <span className="text-[#FFC000] font-bold uppercase text-xs tracking-wider block mb-1">{tr("Диагностика выявила:")}</span>
                      <ul className="list-disc list-inside space-y-1 text-gray-400">
                        <li>{tr("Выход из строя пилотного распределителя.")}</li>
                        <li>{tr("Поломка клапана сумматора потоков.")}</li>
                        <li>{tr("Разрушение основного насоса (оторвало шкив на планшайбе).")}</li>
                        <li>{tr("Стружка во всей гидравлической системе.")}</li>
                      </ul>
                    </div>

                    <div>
                      <span className="text-[#FFC000] font-bold uppercase text-xs tracking-wider block mb-1">{tr("Выполненные работы:")}</span>
                      <ul className="list-disc list-inside space-y-1 text-gray-400">
                        <li>{tr("Замена пилотного распределителя и клапана сумматора.")}</li>
                        <li>{tr("Полная промывка гидравлической системы.")}</li>
                        <li>{tr("Капитальный ремонт основного насоса (замена качающего узла и планшайбы).")}</li>
                      </ul>
                    </div>
                    <Link href={localizedHref("/cases/hitachi-330-5g-plavaet-davlenie-strela-ryvkami/")} className="inline-flex items-center gap-2 font-semibold text-[#FFC000] hover:text-white">
                      {tr("Посмотреть кейс и видео Hitachi 330-5G") + " "}<ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <ServiceFAQ items={content.faq} />
      <section className="py-20 bg-[#FFC000] text-black">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-bebas font-bold break-words text-3xl sm:text-4xl md:text-5xl mb-6 uppercase">
            {tr("Нужен профессиональный ремонт гидравлики?")}</h2>
          <p className="text-xl font-medium mb-8 max-w-2xl mx-auto">
            {tr("Оставьте заявку сейчас. Инженер свяжется с вами для уточнения деталей и расчета стоимости выезда.")}</p>
          <Button
            onClick={() => setIsFormOpen(true)}
            className="bg-black text-white hover:bg-gray-900 font-bebas font-bold text-xl h-16 px-12 rounded uppercase tracking-wide shadow-xl"
          >
            {tr("Оставить заявку")}</Button>
        </div>
      </section>

      {/* B2B Lead Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="bg-[#1a1a1a] border border-white/10 text-white sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-bebas text-2xl text-[#FFC000] uppercase tracking-wide">
              {tr("Заявка на сервисное обслуживание")}</DialogTitle>
          </DialogHeader>

          <B2BLeadForm />
        </DialogContent>
      </Dialog>
      <PumpCaseTeaser />
      </div>
    </>
  );
}

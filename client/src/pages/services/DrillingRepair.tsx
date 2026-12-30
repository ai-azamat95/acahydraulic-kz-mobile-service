import { Phone, CheckCircle2, Wrench, Settings } from "lucide-react";
import { Link } from "wouter";

export default function DrillingRepair() {
  const requestUrl = "https://wa.me/77714177925?text=" + encodeURIComponent("Здравствуйте! Нужна диагностика вертикальной буровой установки.\nМодель техники: ____\nГород / объект: ____\nНеисправность: ____\nФото шильдика приложу в чате.");

  return (
    <div className="min-h-screen bg-[#111111] text-white font-roboto pt-20">
      <div className="container mx-auto px-4 py-4 text-sm text-gray-500">
        <Link href="/" className="hover:text-[#FFC000]">Главная</Link>
        <span className="mx-2">/</span>
        <Link href="/services" className="hover:text-[#FFC000]">Услуги</Link>
        <span className="mx-2">/</span>
        <span className="text-white">Ремонт буровых установок</span>
      </div>

      <section className="relative py-16 md:py-24 border-b border-white/10 overflow-hidden">
        <div className="absolute inset-0 bg-[#1a1a1a]">
           <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-[#151515] to-[#292929] z-10"></div>
        </div>

        <div className="container mx-auto px-4 relative z-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FFC000]/10 border border-[#FFC000]/20 rounded text-[#FFC000] text-xs font-bold uppercase tracking-widest mb-6">
              <Settings size={14} />
              Специализированный сервис
            </div>
            <h1 className="font-bebas font-bold text-3xl sm:text-4xl md:text-6xl leading-[1.02] mb-6 uppercase [overflow-wrap:anywhere]">
              Профессиональный ремонт <br/>
              <span className="text-[#FFC000]">буровых установок (вертикальных)</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-300 mb-8 max-w-2xl leading-relaxed">
              Восстановление гидравлических систем вертикальных буровых установок. Работаем по договору. Выездной сервис на месторождения.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <a href={requestUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-14 w-full max-w-full items-center justify-center rounded bg-[#FFC000] px-5 py-3 text-center font-bebas text-lg font-bold uppercase tracking-wide text-black hover:bg-[#E6AC00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC000] sm:w-auto sm:px-8">Запросить диагностику в WhatsApp</a>
              <a href="tel:+77714177925" className="inline-flex min-h-14 items-center justify-center gap-2 rounded border border-white/20 px-5 py-3 font-bebas text-lg font-bold uppercase tracking-wide hover:border-[#FFC000] hover:text-[#FFC000]"><Phone className="mr-2" size={20} />
                  +7 (771) 417-79-25</a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 border-b border-white/10">
        <div className="container mx-auto px-4">
          <h2 className="font-bebas font-bold text-3xl md:text-5xl uppercase mb-12">
            Что мы <span className="text-[#FFC000]">ремонтируем</span>
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-[#1a1a1a] p-6 rounded border border-white/10 hover:border-[#FFC000]/30 transition-colors">
              <Wrench className="text-[#FFC000] mb-4" size={32} />
              <h3 className="font-bebas text-2xl uppercase mb-3">Гидравлическая система бурения</h3>
              <p className="text-gray-400 leading-relaxed">
                Насосы высокого давления, гидромоторы вращателя, системы подачи. Восстановление рабочих параметров.
              </p>
            </div>

            <div className="bg-[#1a1a1a] p-6 rounded border border-white/10 hover:border-[#FFC000]/30 transition-colors">
              <Settings className="text-[#FFC000] mb-4" size={32} />
              <h3 className="font-bebas text-2xl uppercase mb-3">Системы позиционирования</h3>
              <p className="text-gray-400 leading-relaxed">
                Гидроцилиндры подъёма мачты, выдвижения секций, стабилизации. Диагностика и капитальный ремонт.
              </p>
            </div>

            <div className="bg-[#1a1a1a] p-6 rounded border border-white/10 hover:border-[#FFC000]/30 transition-colors">
              <CheckCircle2 className="text-[#FFC000] mb-4" size={32} />
              <h3 className="font-bebas text-2xl uppercase mb-3">Работа по договору</h3>
              <p className="text-gray-400 leading-relaxed">
                Официальное оформление заказа. Полный пакет документов для нефтегазовых компаний.
              </p>
            </div>

            <div className="bg-[#1a1a1a] p-6 rounded border border-white/10 hover:border-[#FFC000]/30 transition-colors">
              <Wrench className="text-[#FFC000] mb-4" size={32} />
              <h3 className="font-bebas text-2xl uppercase mb-3">Выездной сервис</h3>
              <p className="text-gray-400 leading-relaxed">
                Мобильные бригады выезжают на месторождения. Ремонт на месте. Минимизация простоев оборудования.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-bebas font-bold text-3xl md:text-5xl uppercase mb-6">
            Готовы начать <span className="text-[#FFC000]">сотрудничество?</span>
          </h2>
          <p className="mb-6 text-gray-300">Укажите модель установки, город или объект и неисправность. Фото шильдика можно приложить в открывшемся чате.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href={requestUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-14 w-full max-w-full items-center justify-center rounded bg-[#FFC000] px-5 py-3 text-center font-bebas text-lg font-bold uppercase tracking-wide text-black hover:bg-[#E6AC00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC000] sm:w-auto sm:px-8">Запросить диагностику в WhatsApp</a>
          </div>
        </div>
      </section>
    </div>
  );
}

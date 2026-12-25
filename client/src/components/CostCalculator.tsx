import {tr,localizedHref} from '@/lib/mainText';
import { useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { FloatingField, FloatingInput, FloatingTextarea } from "@/components/ui/floating-field";
import { createContactIntentId, trackFormContactIntent } from "@/lib/contactIntent";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  MessageCircle,
  RotateCcw,
} from "lucide-react";

const WHATSAPP_NUMBER = "77714177925";
const DIAGNOSTIC_TERMS = "Стоимость согласуем до выезда";

// Keep the existing responsive photo boxes; owner portraits need subject-specific
// focal points rather than letterboxing. Original photo files remain untouched.
const equipmentTypes = [
  { id: "excavator", label: "Экскаватор", image: "/images/calculator/owner-excavator.webp", alt: "Экскаватор Hitachi — фото владельца", width: 720, height: 960, position: "50% 10%" },
  { id: "loader", label: "Погрузчик", image: "/images/calculator/owner-loader.webp", alt: "Фронтальный погрузчик — фото владельца", width: 443, height: 960, position: "50% 44%" },
  { id: "bulldozer", label: "Бульдозер", image: "/images/calculator/owner-bulldozer.webp", alt: "Бульдозер на обслуживании — фото владельца", width: 443, height: 960, position: "50% 53%" },
  { id: "grader", label: "Грейдер", image: "/images/calculator/grader.webp", alt: "Автогрейдер с центральным отвалом на дорожных работах" },
  { id: "mining_loader", label: "Шахтный погрузчик", image: "/images/calculator/owner-mining-loader.webp", alt: "Низкопрофильный шахтный погрузчик — фото владельца", width: 443, height: 960, position: "50% 49%" },
  { id: "milling", label: "Дорожная фреза", image: "/images/calculator/owner-road-milling.webp", alt: "Дорожная фреза Wirtgen — фото владельца", width: 443, height: 960, position: "50% 40%" },
  { id: "hdd", label: "ГНБ установка", image: "/images/calculator/owner-hdd-rig.webp", alt: "Установка горизонтально направленного бурения на обслуживании — фото владельца", width: 443, height: 960, position: "50% 49%" },
  { id: "piling", label: "Буровая / сваебойная", image: "/images/calculator/owner-drilling-rig.webp", alt: "Буровая установка — фото владельца", width: 960, height: 540, position: "55% 50%" },
  { id: "other", label: "Другая техника", image: "/images/calculator/owner-other-drilling-rig.webp", alt: "Гусеничная буровая установка — фото владельца", width: 443, height: 960, position: "50% 47%" },
];

const brands = [
  "Caterpillar (CAT)",
  "Komatsu",
  "Hitachi",
  "SANY",
  "XCMG",
  "Volvo CE",
  "Hyundai",
  "Develon / Doosan",
  "Kobelco",
  "JCB",
  "Liebherr",
  "LiuGong",
  "Lonking",
  "Shantui",
  "SDLG",
  "Zoomlion",
  "CASE",
  "New Holland",
  "John Deere",
  "Sumitomo",
  "KATO",
  "Takeuchi",
  "Bobcat",
  "Terex",
  "Wirtgen",
  "BOMAG",
  "Dynapac",
  "HAMM",
  "Sandvik",
  "Epiroc",
  "Atlas Copco",
  "Hidromek",
  "Yanmar",
  "Kubota",
  "Manitou",
  "Merlo",
  "Foton Lovol",
  "SINOMACH",
  "Sunward",
  "Yuchai",
  "Другая марка",
];

const popularModels: Record<string, string[]> = {
  "Caterpillar (CAT)": ["320", "323", "325", "330", "336", "349", "428", "432", "M315"],
  Komatsu: ["PC200", "PC210", "PC220", "PC300", "PC350", "PC400", "PC490", "WA380", "WA470"],
  Hitachi: ["ZX200", "ZX210", "ZX330", "ZX350", "ZX470", "ZX490"],
  SANY: ["SY215", "SY235", "SY305", "SY365H", "SY485"],
  XCMG: ["XE215", "XE260", "XE305", "XE370", "XE490", "XD123"],
  "Volvo CE": ["EC210", "EC220", "EC250", "EC300", "EC380", "EC480"],
  Hyundai: ["R210", "R220", "R300", "R330", "R380", "R520"],
  "Develon / Doosan": ["DX225", "DX300", "DX340", "DX420", "DX480"],
  Kobelco: ["SK200", "SK210", "SK260", "SK350"],
  Liebherr: ["R920", "R934", "R944", "R950", "R956"],
  Shantui: ["SD16", "SD22", "SD32", "SE210", "SE220", "SE370"],
};

const symptoms = [
  { id: "power", label: "Теряет мощность" },
  { id: "slow", label: "Медленно работает гидравлика" },
  { id: "boom", label: "Не поднимает / медленно поднимает стрелу" },
  { id: "travel", label: "Слабый ход / одна сторона забегает" },
  { id: "stall", label: "Глохнет под нагрузкой" },
  { id: "hot", label: "Проблема появляется после нагрева" },
  { id: "jerks", label: "Рывки / пульсации гидравлики" },
  { id: "pump_noise", label: "Шум / гул гидронасоса" },
  { id: "pressure", label: "Низкое или нестабильное давление" },
  { id: "leak", label: "Течь гидравлического масла" },
  { id: "electrical", label: "Ошибка электрики / датчиков / соленоидов" },
  { id: "stopped", label: "Техника полностью не работает" },
  { id: "other", label: "Другая неисправность" },
];

const cities = [
  "Астана",
  "Караганда",
  "Павлодар",
  "Кокшетау",
  "Щучинск",
  "Костанай",
  "Петропавловск",
  "Усть-Каменогорск",
  "Семей",
  "Алматы",
  "Талдыкорган",
  "Шымкент",
  "Тараз",
  "Кызылорда",
  "Актобе",
  "Атырау",
  "Актау",
  "Уральск",
  "Жезказган",
  "Балхаш",
  "Каражал",
  "Другой город / объект",
];

const componentOptions = [
  "Гидронасос",
  "Гидромотор",
  "Распределитель / клапаны",
  "Гидроцилиндр",
  "Электрика / датчики / соленоиды",
  "Вся гидросистема",
  "Не знаю — нужна диагностика",
];

type Selection = {
  equipment: string;
  brand: string;
  model: string;
  component: string;
  symptoms: string[];
  details: string;
  city: string;
  locationDetails: string;
  budgetAccepted: boolean;
  name: string;
  phone: string;
};

const initialSelection: Selection = {
  equipment: "",
  brand: "",
  model: "",
  component: "",
  symptoms: [],
  details: "",
  city: "",
  locationDetails: "",
  budgetAccepted: false,
  name: "",
  phone: "",
};

function track(eventName: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  (window as any).gtag?.("event", eventName, params);
}

function trackTikTok(eventName: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  (window as any).ttq?.track?.(eventName, params);
}

export default function CostCalculator() {
  const formId = useId();
  const fieldId = (name: string) => `${formId}-${name}`;
  const [step, setStep] = useState(1);
  const [selection, setSelection] = useState<Selection>(initialSelection);
  const [budgetRejected, setBudgetRejected] = useState(false);
  const [contactIntentId, setContactIntentId] = useState(createContactIntentId);

  const maxStep = 6;

  const selectedEquipment = equipmentTypes.find((item) => item.id === selection.equipment)?.label || "—";
  const selectedSymptoms = selection.symptoms
    .map((id) => symptoms.find((item) => item.id === id)?.label)
    .filter(Boolean)
    .join(", ");

  const modelSuggestions = useMemo(
    () => (selection.brand ? popularModels[selection.brand] || [] : []),
    [selection.brand]
  );

  const update = <K extends keyof Selection>(key: K, value: Selection[K]) => {
    setSelection((prev) => ({ ...prev, [key]: value }));
  };

  const toggleSymptom = (id: string) => {
    setSelection((prev) => ({
      ...prev,
      symptoms: prev.symptoms.includes(id)
        ? prev.symptoms.filter((symptom) => symptom !== id)
        : [...prev.symptoms, id],
    }));
  };

  const goNext = () => setStep((prev) => Math.min(prev + 1, maxStep));
  const goBack = () => setStep((prev) => Math.max(prev - 1, 1));

  const reset = () => {
    setSelection(initialSelection);
    setBudgetRejected(false);
    setContactIntentId(createContactIntentId());
    setStep(1);
  };

  const acceptBudget = () => {
    update("budgetAccepted", true);
    setBudgetRejected(false);
    track("calculator_budget_accepted", {
      equipment: selectedEquipment,
      brand: selection.brand,
      model: selection.model,
      city: selection.city,
      paid_diagnostics_acknowledged: true,
      price_agreement_pending: true,
    });
    trackTikTok("ViewContent", {
      content_type: "service",
      content_name: "Выездная диагностика гидравлики",
      paid_diagnostics_acknowledged: true,
      price_agreement_pending: true,
    });
    goNext();
  };

  const rejectBudget = () => {
    update("budgetAccepted", false);
    setBudgetRejected(true);
    track("calculator_budget_rejected", {
      equipment: selectedEquipment,
      brand: selection.brand,
      city: selection.city,
      paid_diagnostics_acknowledged: false,
      price_agreement_pending: true,
    });
  };

  const whatsappText = [
    "Здравствуйте! Хочу заказать выездную диагностику ACA Hydraulic.",
    tr("Номер обращения: {{0}}",{0:(contactIntentId)}),
    "",
    tr("Техника: {{0}}",{0:tr(selectedEquipment)}),
    tr("Марка: {{0}}",{0:selection.brand || tr("не указана")}),
    tr("Модель: {{0}}",{0:selection.model || tr("не указана")}),
    tr("Узел: {{0}}",{0:tr(selection.component || "не указан")}),
    tr("Симптомы: {{0}}",{0:selection.symptoms.map(id=>tr(symptoms.find(item=>item.id===id)?.label||'')).filter(Boolean).join(', ') || tr("не указаны")}),
    selection.details ? tr("Описание: {{0}}",{0:(selection.details)}) : "",
    tr("Местонахождение: {{0}}{{1}}",{0:(selection.city),1:(selection.locationDetails ? `, ${selection.locationDetails}` : "")}),
    "Понимаю, что диагностика платная. Прошу согласовать полную стоимость до выезда.",
    selection.name ? tr("Контактное лицо: {{0}}",{0:(selection.name)}) : "",
    selection.phone ? tr("Телефон: {{0}}",{0:(selection.phone)}) : "",
    "",
    "Могу отправить фото шильдика и видео работы техники.",
  ]
    .filter(Boolean)
    .map(line=>tr(line))
    .join("\n");

  const openWhatsApp = () => {
    trackFormContactIntent("calculator", contactIntentId);
  };

  const cardClass = (selected: boolean) =>
    `group relative flex w-full min-w-0 flex-col items-stretch justify-start overflow-hidden rounded-xl border-2 bg-[#1F1F1F] text-left transition-all duration-200 ${
      selected
        ? "border-[#FFB800] shadow-[0_0_25px_rgba(255,184,0,0.32)]"
        : "border-[#3A3A3A] hover:border-[#FFB800] hover:shadow-[0_0_20px_rgba(255,184,0,0.15)]"
    }`;

  return (
    <div className="bg-[#2A2A2A] rounded-lg overflow-hidden shadow-2xl max-w-6xl mx-auto">
      <div className="bg-[#1F1F1F] px-4 md:px-6 py-5 border-b border-white/5">
        <div className="flex flex-wrap gap-4 justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 shrink-0 bg-[#FFB800] rounded-md flex items-center justify-center">
              <FileText size={24} className="text-[#1F1F1F]" strokeWidth={2.5} />
            </div>
            <div>
              <h3 className="font-bold text-lg md:text-2xl text-white tracking-tight">{tr("Согласовать выездную диагностику")}</h3>
              <p className="text-sm text-gray-400">{tr("Заполните данные о технике — это займёт около минуты")}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[#FFB800] font-bold text-lg">{tr("Шаг") + " "}{tr(step)} {" " + tr("из") + " "}{tr(maxStep)}</div>
            <div className="w-24 md:w-36 h-2 bg-[#3A3A3A] rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-[#FFB800] transition-all duration-500 rounded-full"
                style={{ width: `${(step / maxStep) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-[#FFB800]/35 bg-[#FFB800]/10 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-white text-sm md:text-base font-medium">{tr("Выездная диагностика спецтехники")}</span>
          <span className="text-[#FFB800] text-xl md:text-2xl font-extrabold">{tr(DIAGNOSTIC_TERMS)}</span>
        </div>
      </div>

      <div className="p-4 md:p-10 md:min-h-[520px] flex flex-col">
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <h4 className="text-2xl text-white mb-2 font-semibold">{tr("Какая техника требует диагностики?")}</h4>
            <p className="text-gray-400 mb-7">{tr("Выберите тип техники.")}</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
              {equipmentTypes.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => {
                    update("equipment", item.id);
                    setTimeout(goNext, 80);
                  }}
                  aria-pressed={selection.equipment === item.id}
                  className={cardClass(selection.equipment === item.id)}
                >
                  <img
                    src={item.image}
                    alt={tr(item.alt)}
                    width={item.width ?? 768}
                    height={item.height ?? 512}
                    style={item.position ? { objectPosition: item.position } : undefined}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] md:aspect-[3/2]"
                  />
                  <span className="flex min-h-16 items-center justify-center px-2 py-3 text-center text-xs font-semibold leading-tight text-white sm:text-sm md:text-base">
                    {tr(item.label)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300 max-w-3xl mx-auto w-full">
            <h4 className="text-2xl text-white mb-2 font-semibold">{tr("Марка и модель техники")}</h4>
            <p className="text-gray-400 mb-7">{tr("Если модели нет в подсказках, просто введите её вручную.")}</p>

            <FloatingField id={fieldId("brand")} label={tr("Марка *")} alwaysFloat className="mb-5">
            <select id={fieldId("brand")}
              value={selection.brand}
              onChange={(e) => {
                update("brand", e.target.value);
                update("model", "");
              }}
              className="floating-field__control"
            >
              <option value="">{tr("Выберите марку")}</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>{tr(brand)}</option>
              ))}
            </select>
            </FloatingField>

            <FloatingInput id={fieldId("model")} label={tr("Модель *")}
              value={selection.model}
              onChange={(e) => update("model", e.target.value)}
              list="equipment-models"
              placeholder={tr("Например: SY365H, CAT 330, ZX330, PC300")}
            />
            <datalist id="equipment-models">
              {modelSuggestions.map((model) => <option key={model} value={model} />)}
            </datalist>

            <div className="mt-8 flex justify-between gap-3">
              <Button variant="ghost" onClick={goBack} className="text-gray-400 hover:text-white hover:bg-[#3A3A3A]">{tr("← Назад")}</Button>
              <Button
                onClick={goNext}
                disabled={!selection.brand || !selection.model.trim()}
                className="bg-[#FFB800] text-[#1F1F1F] hover:bg-[#FFC000] font-bold px-7"
              >
                {tr("Продолжить →")}</Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <h4 className="text-2xl text-white mb-2 font-semibold">{tr("Что происходит с техникой?")}</h4>
            <p className="text-gray-400 mb-7">{tr("Можно выбрать несколько симптомов.")}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-7">
              {symptoms.map((item) => {
                const active = selection.symptoms.includes(item.id);
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => toggleSymptom(item.id)}
                    className={`p-4 border-2 rounded-xl flex items-center gap-4 text-left bg-[#1F1F1F] transition-all ${
                      active ? "border-[#FFB800] shadow-[0_0_18px_rgba(255,184,0,0.2)]" : "border-[#3A3A3A] hover:border-[#FFB800]/60"
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 ${active ? "border-[#FFB800] bg-[#FFB800]" : "border-gray-500"}`}>
                      {active && <CheckCircle2 className="w-4 h-4 text-[#1F1F1F]" strokeWidth={3} />}
                    </div>
                    <span className="text-white font-medium">{tr(item.label)}</span>
                  </button>
                );
              })}
            </div>

            <FloatingField id={fieldId("component")} label={tr("Какой узел подозреваете?")} alwaysFloat className="mb-5">
            <select id={fieldId("component")}
              value={selection.component}
              onChange={(e) => update("component", e.target.value)}
              className="floating-field__control"
            >
              <option value="">{tr("Выберите, если знаете")}</option>
              {componentOptions.map((item) => <option key={item} value={item}>{tr(item)}</option>)}
            </select>
            </FloatingField>

            <FloatingTextarea label={tr("Коротко опишите неисправность")}
              value={selection.details}
              onChange={(e) => update("details", e.target.value)}
              placeholder={tr("Например: после 40 минут работы теряет мощность, давление падает, стрела поднимается медленно...")}
              rows={3}
            />

            <div className="mt-7 flex justify-between gap-3">
              <Button variant="ghost" onClick={goBack} className="text-gray-400 hover:text-white hover:bg-[#3A3A3A]">{tr("← Назад")}</Button>
              <Button
                onClick={goNext}
                disabled={selection.symptoms.length === 0}
                className="bg-[#FFB800] text-[#1F1F1F] hover:bg-[#FFC000] font-bold px-7"
              >
                {tr("Продолжить →")}</Button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300 max-w-3xl mx-auto w-full">
            <h4 className="text-2xl text-white mb-2 font-semibold">{tr("Где находится техника?")}</h4>
            <p className="text-gray-400 mb-7">{tr("ACA Hydraulic выезжает на объекты по Казахстану.")}</p>

            <FloatingField id={fieldId("city")} label={tr("Город / регион *")} alwaysFloat className="mb-5">
            <select id={fieldId("city")}
              value={selection.city}
              onChange={(e) => update("city", e.target.value)}
              className="floating-field__control"
            >
              <option value="">{tr("Выберите город")}</option>
              {cities.map((city) => <option key={city} value={city}>{tr(city)}</option>)}
            </select>
            </FloatingField>

            <FloatingInput id={fieldId("locationDetails")} label={tr("Объект / район / ближайший населённый пункт")} alwaysFloat fieldClassName="floating-field--long"
              value={selection.locationDetails}
              onChange={(e) => update("locationDetails", e.target.value)}
              placeholder={tr("Например: карьер, 80 км от Караганды")}
            />

            <div className="mt-8 flex justify-between gap-3">
              <Button variant="ghost" onClick={goBack} className="text-gray-400 hover:text-white hover:bg-[#3A3A3A]">{tr("← Назад")}</Button>
              <Button
                onClick={() => {
                  track("calculator_price_gate_view", { city: selection.city, price_agreement_pending: true });
                  goNext();
                }}
                disabled={!selection.city}
                className="bg-[#FFB800] text-[#1F1F1F] hover:bg-[#FFC000] font-bold px-7"
              >
                {tr("Узнать условия →")}</Button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300 max-w-3xl mx-auto w-full text-center">
            <div className="w-20 h-20 bg-[#FFB800]/15 rounded-full flex items-center justify-center mx-auto mb-5 border-2 border-[#FFB800]/50">
              <CheckCircle2 className="w-10 h-10 text-[#FFB800]" strokeWidth={2.5} />
            </div>
            <h4 className="text-2xl md:text-4xl font-bold text-white mb-3">{tr("Выездная диагностика спецтехники")}</h4>
            <div className="text-2xl md:text-3xl font-extrabold text-[#FFB800] my-6">{tr(DIAGNOSTIC_TERMS)}</div>

            <div className="text-left bg-[#1F1F1F] border-2 border-[#3A3A3A] rounded-xl p-5 md:p-7 mb-6">
              <p className="text-white font-semibold mb-4">{tr("Это не просто подключение сканера. В зависимости от неисправности проверяем:")}</p>
              <div className="grid md:grid-cols-2 gap-3 text-gray-300 text-sm md:text-base">
                <div>{tr("✓ давление и работу гидросистемы под нагрузкой")}</div>
                <div>{tr("✓ насосы, регуляторы и управляющее давление")}</div>
                <div>{tr("✓ распределители, клапаны и утечки")}</div>
                <div>{tr("✓ датчики, соленоиды и электропроводку")}</div>
                <div>{tr("✓ фактические параметры неисправности")}</div>
                <div>{tr("✓ причину отказа до замены дорогих узлов")}</div>
              </div>
              <p className="text-gray-400 text-sm mt-5 border-t border-white/10 pt-4">
                {tr("Диагностика платная. Стоимость диагностики и выезда зависит от местонахождения и характера неисправности; согласуем её заранее. Ремонт, запчасти, доставка и дополнительные работы рассчитываются отдельно после диагностики.")}</p>
            </div>

            {budgetRejected && (
              <div className="mb-6 rounded-xl border border-orange-400/40 bg-orange-400/10 p-4 text-left flex gap-3">
                <AlertTriangle className="text-orange-400 shrink-0 mt-0.5" size={22} />
                <div>
                  <div className="text-white font-semibold">{tr("Заявка на выезд не оформлена")}</div>
                  <div className="text-gray-300 text-sm mt-1">{tr("Наш формат работы рассчитан на профессиональную выездную диагностику сложных неисправностей спецтехники.")}</div>
                </div>
              </div>
            )}

            <div className="flex flex-col md:flex-row gap-3 justify-center">
              <Button
                onClick={acceptBudget}
                className="bg-[#FFB800] text-[#1F1F1F] hover:bg-[#FFC000] font-extrabold px-7 py-6 h-auto text-base md:text-lg"
              >
                {tr("Условия понятны →")}</Button>
              <Button
                variant="outline"
                onClick={rejectBudget}
                className="border-2 border-[#3A3A3A] text-gray-300 hover:text-white hover:bg-[#3A3A3A] px-6 py-6 h-auto"
              >
                {tr("Пока не подходит")}</Button>
            </div>
            <Button variant="ghost" onClick={goBack} className="mt-5 text-gray-500 hover:text-white hover:bg-[#3A3A3A]">{tr("← Изменить данные")}</Button>
          </div>
        )}

        {step === 6 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300 max-w-3xl mx-auto w-full">
            <div className="text-center mb-7">
              <div className="w-16 h-16 bg-[#25D366]/15 rounded-full flex items-center justify-center mx-auto mb-4 border border-[#25D366]/40">
                <MessageCircle className="w-8 h-8 text-[#25D366]" />
              </div>
              <h4 className="text-2xl md:text-3xl font-bold text-white">{tr("Заявка подготовлена")}</h4>
              <p className="text-gray-400 mt-2">{tr("Оставьте контакт и отправьте данные в WhatsApp. Там же можно приложить фото шильдика и видео работы техники.")}</p>
            </div>

            <div className="bg-[#1F1F1F] rounded-xl border border-[#3A3A3A] p-5 mb-6 text-sm md:text-base">
              <div className="grid grid-cols-[120px_1fr] md:grid-cols-[160px_1fr] gap-y-3 gap-x-3">
                <span className="text-gray-500">{tr("Техника")}</span><span className="text-white font-medium">{tr(selectedEquipment)}</span>
                <span className="text-gray-500">{tr("Марка / модель")}</span><span className="text-white font-medium">{tr(selection.brand)} {tr(selection.model)}</span>
                <span className="text-gray-500">{tr("Где находится")}</span><span className="text-white font-medium">{tr(selection.city)}{tr(selection.locationDetails ? `, ${selection.locationDetails}` : "")}</span>
                <span className="text-gray-500">{tr("Диагностика")}</span><span className="text-[#FFB800] font-bold">{tr("Платная.") + " "}{tr(DIAGNOSTIC_TERMS)}</span>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div>
                <FloatingInput id={fieldId("name")} label={tr("Контактное лицо")} autoComplete="name"
                  value={selection.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder={tr("Ваше имя")}
                />
              </div>
              <div>
                <FloatingInput id={fieldId("phone")} label={tr("Телефон / WhatsApp *")} type="tel" autoComplete="tel"
                  value={selection.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="+7 7__ ___ __ __"
                  inputMode="tel"
                />
              </div>
            </div>

            <a
              href={localizedHref(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappText)}`)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={openWhatsApp}
              data-aca-contact-managed="react"
              className={!selection.phone.trim() ? "pointer-events-none opacity-50" : ""}
            >
              <Button
                disabled={!selection.phone.trim() || !selection.budgetAccepted}
                className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-extrabold py-6 h-auto text-base md:text-lg rounded-lg"
              >
                <MessageCircle className="w-6 h-6 mr-3" />
                {tr("Отправить заявку в WhatsApp")}</Button>
            </a>

            <p className="text-xs text-gray-500 text-center mt-3">{tr("Кнопка откроет подготовленное сообщение в WhatsApp. Отправьте его, чтобы согласовать стоимость диагностики и выезда.")}</p>

            <div className="mt-7 flex flex-wrap justify-between gap-3">
              <Button variant="ghost" onClick={goBack} className="text-gray-400 hover:text-white hover:bg-[#3A3A3A]">{tr("← Назад")}</Button>
              <Button variant="outline" onClick={reset} className="border-[#3A3A3A] text-gray-300 hover:bg-[#3A3A3A] hover:text-white">
                <RotateCcw className="w-4 h-4 mr-2" />
                {tr("Начать заново")}</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

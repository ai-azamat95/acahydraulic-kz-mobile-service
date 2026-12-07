import type { CatalogLanguage } from "@/content/partsCatalog";

export const PUMP_CATEGORY_CANONICAL_URL =
  "https://acahydraulic.kz/catalog/category/hydraulic-pumps/";

const PUMP_CATEGORY_WHATSAPP_NUMBER = "77714177925";

type PumpCategoryEntryCopy = {
  partAction: string;
  whatsAppAction: string;
  messageIntro: string;
  partField: string;
  cityField: string;
  photoPrompt: string;
  pageField: string;
};

export const pumpCategoryEntryCopy: Record<CatalogLanguage, PumpCategoryEntryCopy> = {
  ru: {
    partAction: "Знаю артикул",
    whatsAppAction: "Отправить фото шильдика в WhatsApp",
    messageIntro: "Здравствуйте! Помогите подобрать гидронасос по фото шильдика.",
    partField: "Деталь / артикул:",
    cityField: "Город:",
    photoPrompt: "Фото шильдика прикреплю к сообщению.",
    pageField: "Страница",
  },
  kz: {
    partAction: "Артикулды білемін",
    whatsAppAction: "Шильдик фотосын WhatsApp-қа жіберу",
    messageIntro: "Сәлеметсіз бе! Шильдик фотосы бойынша гидросорғыны таңдауға көмектесіңіз.",
    partField: "Бөлшек / артикул:",
    cityField: "Қала:",
    photoPrompt: "Шильдик фотосын хабарламаға тіркеймін.",
    pageField: "Бет",
  },
  en: {
    partAction: "I know the part number",
    whatsAppAction: "Send a nameplate photo on WhatsApp",
    messageIntro: "Hello. Please help me source a hydraulic pump from the nameplate photo.",
    partField: "Part / part number:",
    cityField: "City:",
    photoPrompt: "I will attach the nameplate photo.",
    pageField: "Page",
  },
};

export function pumpCategoryWhatsAppHref(language: CatalogLanguage) {
  const copy = pumpCategoryEntryCopy[language];
  const message = [
    copy.messageIntro,
    copy.partField,
    copy.cityField,
    copy.photoPrompt,
    `${copy.pageField}: ${PUMP_CATEGORY_CANONICAL_URL}`,
  ].join("\n");

  return `https://wa.me/${PUMP_CATEGORY_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

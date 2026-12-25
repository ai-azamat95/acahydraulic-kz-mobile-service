import {tr,localizedHref,currentMainLocale,mainBasePath} from '@/lib/mainText';
import {mainSearchHref,mainPagePaths,mainLocalePath} from '@shared/main-locales.mjs';
import { mergeStock } from "@/lib/stockSearch";
import ACALandingVisual from "@/components/ACALandingVisual";
import { PaymentTrustFooter } from "@/components/PaymentTrust";
import catalogSections from "@shared/catalog-sections.json";
import { CATALOG_PAGE_SIZE, catalogPage, catalogPageHref } from "@shared/catalog-pagination.mjs";
import { CatalogPagination } from "@/components/catalog/CatalogPagination";
import catalogHomeSeo from "@shared/catalog-home-seo.json";
import { catalogProductName, catalogProductIsPumpListing } from "@shared/catalog-product-seo.mjs";
import SiteHomeLink from "@/components/SiteHomeLink";
import stockRows from "@shared/stock-parts.json";
import { productsForBrand, stockCatalogProducts } from "@shared/brand-catalog.mjs";
import CatalogDirectory from "@/components/catalog/CatalogDirectory";
import CatalogFeaturedVideo from "@/components/catalog/CatalogFeaturedVideo";
import DesktopCatalogMenu from "@/components/catalog/DesktopCatalogMenu";
import "@/components/catalog/catalog-entry-hierarchy.css";
import { BrandPumpShowcase } from "@/components/catalog/BrandPumpShowcase";
import { PumpBrandNavigation } from "@/components/catalog/PumpBrandNavigation";
import PumpSupplyOffers, { supplyPumpOffers, pumpSupplyLabels } from "@/components/catalog/PumpSupplyOffers";
import NshPumpSelection from "@/components/catalog/NshPumpSelection";
import { pumpCasePath } from "@/content/pumpCases";
import { catalogBrandFilterHref, catalogCategoryParam, catalogSearchHref } from "@/lib/catalogLinks";
import { catalogQuickSearchStatus } from "@/lib/catalogAvailability";
import { catalogMatchesQuery } from "@/lib/catalogSearch";
import { FormEvent, Fragment, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useParams, useSearch } from "wouter";
import { Link } from "@/components/MainLink";
import {
  ArrowLeft,
  Boxes,
  Cable,
  Check,
  ChevronRight,
  CircuitBoard,
  Cog,
  Fan,
  Fuel,
  Gauge,
  MessageCircle,
  Monitor,
  PackageCheck,
  PackageSearch,
  Search,
  ScanLine,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Truck,
  Wrench,
} from "lucide-react";

import { SEO } from "@/components/SEO";
import { CartButton } from "@/components/cart/CartButton";
import { CatalogLanguageControl } from "@/components/catalog/CatalogLanguageControl";
import { ProductResults } from "@/components/catalog/ProductResults";
import { catalogCopy, partCategories, supportedBrands, type CatalogLanguage } from "@/content/partsCatalog";
import { useCatalogIndex } from "@/hooks/useCatalogProducts";
import { catalogAnalyticsItem, catalogSearchAnalyticsParams, trackCatalogEvent } from "@/lib/catalogAnalytics";
import {
  catalogBrandLandings,
  catalogCategoryLandings,
  categorySeoContent,
  categorySelectionGuide,
  brandSelectionGuide,
  extractBrandSlugs,
  extractModelLandings,
  landingSearchText,
  modelLandingFromSlug,
} from "@/lib/catalogLandings";

const categoryIcons: Record<(typeof partCategories)[number]["id"], typeof Gauge> = {
  "construction-machinery": Truck,
  "attachments": Wrench,
  "hydraulic-pumps": Gauge,
  "gear-pumps": Cog,
  "piston-pumps": Gauge,
  "main-control-valves": Wrench,
  "pump-parts": Settings,
  "hydraulic-motors": Cog,
  "final-drives": Boxes,
  "control-valves": Wrench,
  electrical: CircuitBoard,
  "wiring-harnesses": Cable,
  controllers: CircuitBoard,
  monitors: Monitor,
  "seals-filters": PackageCheck,
  "engine-fuel": Fuel,
  "engine-rebuild-kits": Settings,
  "fuel-injectors": Fuel,
  "fuel-pumps": Fuel,
  "turbochargers": Fan,
  "air-compressors": Gauge,
  "fuel-common-rails": Fuel,
  "air-conditioning": Fan,
  "diagnostic-tools": ScanLine,
  "other-parts": PackageSearch,
};
const WHATSAPP_NUMBER = "77714177925";
const sectionIcons = { equipment: Truck, hydraulics: Gauge, electrical: CircuitBoard, engines: Cog, other: PackageCheck };
const completeEngineCategoryCopy: Record<CatalogLanguage, { title: string; subtitle: string }> = {
  ru: { title: "Двигатели в сборе", subtitle: "Поставка и монтаж" },
  kz: { title: "Қозғалтқыштар жинағы", subtitle: "Жеткізу және орнату" },
  en: { title: "Complete engines", subtitle: "Supply and installation" },
};
// Local representative product photos keep category navigation fast and consistent.
const categoryImageOverrides: Record<string, string> = {
  "turbochargers": "/catalog-assets/turbochargers/10r9578-1.webp",
  "air-compressors": "/catalog-assets/category-air-compressor.webp",
  "hydraulic-pumps": "/catalog-assets/category-hydraulic-pump.jpg",
  "gear-pumps": "/catalog-assets/category-gear-pump.jpg",
  "piston-pumps": "/catalog-assets/category-piston-pump.jpg",
  "main-control-valves": "/catalog-assets/category-main-control-valve.jpg",
  "pump-parts": "/catalog-assets/category-pump-parts.jpg",
  "hydraulic-motors": "/catalog-assets/category-hydraulic-motor.jpg",
  "final-drives": "/catalog-assets/final-drive-category.jpg",
  "control-valves": "/catalog-assets/category-control-valve.jpg",
  "electrical": "/catalog-assets/category-electrical.jpg",
  "wiring-harnesses": "/catalog-assets/category-wiring-harness.jpg",
  controllers: "/catalog-assets/category-controller.jpg",
  monitors: "/catalog-assets/category-monitor.jpg",
  "seals-filters": "/catalog-assets/category-seals-filters.jpg",
  "engine-fuel": "/catalog-assets/category-engine-fuel.jpg",
  "engine-rebuild-kits": "/catalog-assets/category-engine-rebuild-kit.jpg",
  "fuel-injectors": "/catalog-assets/category-fuel-injector.jpg",
  "fuel-pumps": "/catalog-assets/category-fuel-pump.jpg",
  "fuel-common-rails": "/catalog-assets/category-fuel-common-rail.webp",
  "air-conditioning": "/catalog-assets/category-air-conditioning.jpg",
  "diagnostic-tools": "/catalog-assets/category-diagnostic-tools.jpg",
  "other-parts": "/catalog-assets/category-other-parts.jpg",
};

function categoryThumbnail(source: string) {
  try {
    const url = new URL(source);
    if (url.hostname === "cdn.shopify.com" || url.hostname.endsWith(".shopify.com")) {
      url.searchParams.set("width", "480");
    }
    return url.href;
  } catch {
    return source;
  }
}

function categoryCountLabel(count: number, language: CatalogLanguage) {
  const locale = language === "kz" ? "kk-KZ" : language === "en" ? "en-US" : "ru-RU";
  const formattedCount = count.toLocaleString(locale);
  if(currentMainLocale()==='zh')return tr('{{0}} товаров',{0:formattedCount});
  if (language === "kz") return tr("{{0}} тауар",{0:(formattedCount)});
  if (language === "en") return `${formattedCount} ${count === 1 ? "item" : "items"}`;
  const plural = new Intl.PluralRules("ru-RU").select(count);
  const noun = plural === "one" ? "товар" : plural === "few" ? "товара" : "товаров";
  return `${formattedCount} ${noun}`;
}

function visibleProductsLabel(start: number, shown: number, total: number, language: CatalogLanguage) {
  const range = total ? `${start + 1}–${start + shown}` : "0";
  const available = total.toLocaleString(language === "en" ? "en-US" : language === "kz" ? "kk-KZ" : "ru-RU");
  if (language === "kz") return tr("{{0}} / {{1}} тауар · бір бетте 10",{0:(range),1:(available)});
  if (language === "en") return `${range} of ${available} products · 10 per page`;
  return tr("{{0}} из {{1}} товаров · по 10 на странице",{0:(range),1:(available)});
}

function catalogProgressLabel(loaded: number, total: number, language: CatalogLanguage) {
  const locale = language === "kz" ? "kk-KZ" : language === "en" ? "en-US" : "ru-RU";
  const ready = loaded.toLocaleString(locale);
  const available = total.toLocaleString(locale);
  if (language === "kz") return tr("{{0}} / {{1}} тауар жүктелді — қалғаны жүктелуде…",{0:(ready),1:(available)});
  if (language === "en") return `Loaded ${ready} of ${available} products — loading the rest…`;
  return tr("Загружено {{0}} из {{1}} товаров — загружаем остальные…",{0:(ready),1:(available)});
}

type SearchMode = "part" | "oem" | "vin";

function categoryFromSearch(search: string) {
  const requestedCategory = catalogCategoryParam(search);
  return partCategories.some((item) => item.id === requestedCategory) ? requestedCategory : "";
}

const enhancementCopy = {
  ru: {
    searchModes: [
      { id: "part", label: "Номер / название", placeholder: "K5V160DT, 90R055, гидронасос..." },
      { id: "oem", label: "OEM номер", placeholder: "Введите OEM / артикул производителя" },
      { id: "vin", label: "VIN / серийный №", placeholder: "Введите VIN или серийный номер техники" },
    ],
    catalogSearch: "Найти в каталоге",
    whatsappPick: "Подобрать в WhatsApp",
    vinNote: "Подбор по VIN и серийному номеру требует ручной сверки комплектации — заявка откроется в WhatsApp.",
    promoTitle: "Спецпредложения",
    promoCode: "Промокод",
    promos: [
      { eyebrow: "Первый заказ", title: "Скидка 5%", text: "Используйте промокод ACA5 при первом заказе запчастей.", badge: "ACA5" },
      { eyebrow: "Точный подбор", title: "OEM • модель • шильдик", text: "Сверяем номер, исполнение, разъёмы, вал, фланец и порты до оплаты.", badge: "CHECK" },
      { eyebrow: "Варианты поставки", title: "Оригинал • Китай • Корея", text: "Предложим несколько вариантов по цене и сроку — без подмены позиции.", badge: "OEM" },
    ],
    supplyTitle: "Какой вариант нужен?",
    supplyText: "Выберите предпочтение — оно попадёт в заявку менеджеру.",
    supplyOptions: ["Оригинал OEM", "Китайский аналог", "Корейский аналог", "Проверенный аналог"],
    categoriesHint: "Выберите категорию — откроется отдельная страница со всеми товарами раздела.",
    showAll: "Все товары",
    searchType: "Тип поиска",
    supplyType: "Вариант поставки",
  },
  kz: {
    searchModes: [
      { id: "part", label: "Нөмір / атауы", placeholder: "K5V160DT, 90R055, гидросорғы..." },
      { id: "oem", label: "OEM нөмірі", placeholder: "OEM / өндіруші артикулын енгізіңіз" },
      { id: "vin", label: "VIN / сериялық №", placeholder: "VIN немесе техника сериялық нөмірін енгізіңіз" },
    ],
    catalogSearch: "Каталогтан табу",
    whatsappPick: "WhatsApp арқылы іріктеу",
    vinNote: "VIN және сериялық нөмір бойынша іріктеу комплектацияны қолмен тексеруді талап етеді — өтінім WhatsApp-та ашылады.",
    promoTitle: "Арнайы ұсыныстар",
    promoCode: "Промокод",
    promos: [
      { eyebrow: "Алғашқы тапсырыс", title: "5% жеңілдік", text: "Алғашқы қосалқы бөлшек тапсырысында ACA5 промокодын қолданыңыз.", badge: "ACA5" },
      { eyebrow: "Дәл іріктеу", title: "OEM • модель • тақтайша", text: "Төлемге дейін нөмірді, орындалуын, қосқыштарды, білікті, фланецті және порттарды тексереміз.", badge: "CHECK" },
      { eyebrow: "Жеткізу нұсқалары", title: "Түпнұсқа • Қытай • Корея", text: "Баға мен мерзім бойынша бірнеше нұсқа ұсынамыз — позицияны алмастырмаймыз.", badge: "OEM" },
    ],
    supplyTitle: "Қай нұсқа қажет?",
    supplyText: "Қалауыңызды таңдаңыз — ол менеджерге өтініммен бірге түседі.",
    supplyOptions: ["Түпнұсқа OEM", "Қытай баламасы", "Корея баламасы", "Тексерілген балама"],
    categoriesHint: "Санатты таңдаңыз — бөлімдегі барлық тауарлар жеке бетте ашылады.",
    showAll: "Барлық тауарлар",
    searchType: "Іздеу түрі",
    supplyType: "Жеткізу нұсқасы",
  },
  en: {
    searchModes: [
      { id: "part", label: "Part / description", placeholder: "K5V160DT, 90R055, hydraulic pump..." },
      { id: "oem", label: "OEM number", placeholder: "Enter OEM / manufacturer part number" },
      { id: "vin", label: "VIN / serial no.", placeholder: "Enter machine VIN or serial number" },
    ],
    catalogSearch: "Search catalogue",
    whatsappPick: "Source on WhatsApp",
    vinNote: "VIN and serial-number sourcing requires a manual configuration check, so the request opens in WhatsApp.",
    promoTitle: "Special offers",
    promoCode: "Promo code",
    promos: [
      { eyebrow: "First order", title: "5% off", text: "Use promo code ACA5 on your first parts order.", badge: "ACA5" },
      { eyebrow: "Exact fitment", title: "OEM • model • nameplate", text: "We verify the number, configuration, connectors, shaft, flange and ports before payment.", badge: "CHECK" },
      { eyebrow: "Supply options", title: "Genuine • China • Korea", text: "We can quote multiple options by price and lead time without substituting the part.", badge: "OEM" },
    ],
    supplyTitle: "Which supply option do you need?",
    supplyText: "Choose a preference and it will be included in the sourcing request.",
    supplyOptions: ["Genuine OEM", "Chinese alternative", "Korean alternative", "Verified aftermarket"],
    categoriesHint: "Choose a category to open a dedicated page with all products in that section.",
    showAll: "All products",
    searchType: "Search type",
    supplyType: "Supply option",
  },
} as const;

export default function Catalog() {
  const params = useParams<{ categoryId?: string; brandSlug?: string; modelSlug?: string }>();
  const [location, navigate] = useLocation();
  const urlSearch = useSearch();
  const urlQuery = new URLSearchParams(urlSearch).get("q") || "";
  const routeCategory = partCategories.some((item) => item.id === params.categoryId) ? params.categoryId || "" : "";
  const routeBrand = catalogBrandLandings.find((item) => item.slug === params.brandSlug);
  const routeModel = params.modelSlug ? modelLandingFromSlug(params.modelSlug) : null;
  const [legacyLanguage, setLegacyLanguage] = useState<CatalogLanguage>('ru');
  const isMainCatalog = mainBasePath(location) === '/catalog';
  const language:CatalogLanguage = isMainCatalog
    ? currentMainLocale()==='en'?'en':currentMainLocale()==='kk'?'kz':'ru'
    : legacyLanguage;
  const translatedRoot=currentMainLocale()!=='ru'&&isMainCatalog;
  const [partQuery, setPartQuery] = useState(urlQuery);
  const [brand, setBrand] = useState(routeBrand?.name || "");
  const [machineModel, setMachineModel] = useState(routeModel?.label || "");
  const searchCategory = categoryFromSearch(urlSearch);
  const [category, setCategory] = useState(routeCategory || searchCategory);
  const [searchMode, setSearchMode] = useState<SearchMode>("part");
  const [supplyOption, setSupplyOption] = useState("");
  const [deliveryChoice, setDeliveryChoice] = useState("");
  useEffect(() => { setDeliveryChoice(""); setSupplyOption(""); }, [language]);
  const [formError, setFormError] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const requestedPage = catalogPage(urlSearch);
  const previousPageRef = useRef(requestedPage);
  const skipPageScrollRef = useRef(false);
  const resetPage = () => {
    if (requestedPage !== 1) {
      skipPageScrollRef.current = true;
      navigate(catalogPageHref(location, urlSearch, 1), { replace: true });
    }
  };
  const resultsRef = useRef<HTMLDivElement>(null);
  const trackedLandingRef = useRef("");
  const copy = catalogCopy[language];
  const ui = enhancementCopy[language];
  const { products, productCount, categorySummary, directorySeed, loading, error, complete, loadComplete, retry } = useCatalogIndex(routeCategory || undefined);
  const deferredQuery = useDeferredValue(`${searchMode === "vin" ? "" : partQuery} ${machineModel}`.trim().toLowerCase());
  const activeSearchMode = ui.searchModes.find((item) => item.id === searchMode) || ui.searchModes[0];

  useEffect(() => {
    const nextCategory = routeCategory || (params.categoryId ? "" : searchCategory);
    setCategory(nextCategory);
    setBrand(routeBrand?.name || "");
    setMachineModel(routeModel?.label || "");
    window.scrollTo(0, 0);
  }, [params.brandSlug, params.categoryId, params.modelSlug, routeBrand?.name, routeCategory, routeModel?.label, searchCategory]);

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id.startsWith("section-")) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
  }, [params.categoryId, params.brandSlug, params.modelSlug]);

  const selectedCategory = useMemo(
    () => partCategories.find((item) => item.id === category),
    [category],
  );

  useEffect(() => {
    setPartQuery(urlQuery);
    setSearchMode("part");
    setFormError("");
    if (urlQuery) window.scrollTo(0, 0);
  }, [urlQuery]);

  const categoryStats = useMemo(() => {
    const stats: Record<string, { count: number; imageUrl: string | null }> = {};
    const hasPublishedSummary = Object.keys(categorySummary).length > 0;
    for (const item of partCategories) {
      const summary = categorySummary[item.id];
      stats[item.id] = { count: summary?.count || 0, imageUrl: summary?.imageUrl || null };
    }
    if (!hasPublishedSummary) {
      for (const product of products) {
        for (const categoryId of product.categories || [product.category]) {
          const stat = stats[categoryId];
          if (!stat) continue;
          stat.count += 1;
          if (!stat.imageUrl && product.imageUrl) stat.imageUrl = product.imageUrl;
        }
      }
    }
    return stats;
  }, [categorySummary, products]);

  const brandStats = useMemo(() => {
    if(!complete&&directorySeed)return new Map(Object.entries(directorySeed.brandCounts));
    const stats = new Map<string, number>();
    for (const product of products) {
      for (const slug of extractBrandSlugs(landingSearchText(product))) {
        stats.set(slug, (stats.get(slug) || 0) + 1);
      }
    }
    const stock = stockCatalogProducts(stockRows, products);
    for (const brand of catalogBrandLandings.filter(brand => brand.slug === 'dana-spicer' || brand.slug === 'carraro')) {
      stats.set(brand.slug, productsForBrand(products, stock, brand).length);
    }
    return stats;
  }, [products,complete,directorySeed]);

  const modelStats = useMemo(() => {
    if(!complete&&directorySeed)return directorySeed.models;
    const stats = new Map<string, ReturnType<typeof extractModelLandings>[number] & { count: number }>();
    for (const product of products) {
      for (const model of extractModelLandings(landingSearchText(product))) {
        const current = stats.get(model.slug);
        stats.set(model.slug, { ...model, count: (current?.count || 0) + 1 });
      }
    }
    return Array.from(stats.values()).filter((item) => item.count >= 8).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [products,complete,directorySeed]);

  const navigationModels = useMemo(() => {
    if (!category && !routeBrand && !routeModel) return modelStats;
    const counts = new Map<string, number>();
    for (const product of products) {
      if (category && !(product.categories || [product.category]).includes(category)) continue;
      const text = landingSearchText(product);
      if (routeBrand && !extractBrandSlugs(text).includes(routeBrand.slug)) continue;
      const models = extractModelLandings(text);
      if (routeModel && !models.some(model => model.slug === routeModel.slug)) continue;
      for (const model of models) counts.set(model.slug, (counts.get(model.slug) || 0) + 1);
    }
    return modelStats
      .filter(model => model.slug !== routeModel?.slug && (counts.get(model.slug) || 0) > 0)
      .map(model => ({ ...model, count: counts.get(model.slug)! }));
  }, [category, routeBrand?.slug, routeModel?.slug, modelStats, products]);

  const filterProducts = useCallback((query: string) => {
    const brandNeedle = brand.toLowerCase();
    const hydraulicPumpsOnly = category === "hydraulic-pumps" || /^(?:гидронасос|hydraulic pump)$/i.test(query.trim());
    const genericPumpQuery = /^(?:насос|pump)$/i.test(query.trim());
    const matches = products.filter((product) => {
      const categories = product.categories || [product.category];
      if (category && !categories.includes(category)) return false;
      if (hydraulicPumpsOnly && !catalogProductIsPumpListing(product)) return false;
      if (genericPumpQuery && !catalogProductIsPumpListing(product) && !categories.includes("fuel-pumps")) return false;
      const landingText = landingSearchText(product);
      const haystack = landingText.toLowerCase();
      if (routeBrand && !extractBrandSlugs(landingText).includes(routeBrand.slug)) return false;
      if (routeModel && !extractModelLandings(landingText).some((item) => item.slug === routeModel.slug)) return false;
      if (!routeBrand && brandNeedle && !haystack.includes(brandNeedle)) return false;
      if (query) {
        if (!catalogMatchesQuery(product, query)) return false;
      }
      return true;
    });
    if (category || routeBrand || routeModel || hydraulicPumpsOnly || genericPumpQuery) return matches;
    return mergeStock(matches, query, brandNeedle);
  }, [brand, category, products, routeBrand, routeModel]);

  const filteredProducts = useMemo(() => filterProducts(deferredQuery), [deferredQuery, filterProducts]);

  const pages = Math.max(1, Math.ceil(filteredProducts.length / CATALOG_PAGE_SIZE));
  const page = complete ? Math.min(requestedPage, pages) : requestedPage;
  const pageStart = (page - 1) * CATALOG_PAGE_SIZE;
  const pageProducts = filteredProducts.slice(pageStart, pageStart + CATALOG_PAGE_SIZE);
  const activeSection = catalogSections.find(section => section.categories.includes(category));
  const pageHref = (next: number) => catalogPageHref(location, urlSearch, next);

  useEffect(() => {
    if (complete && requestedPage !== page) navigate(catalogPageHref(location, urlSearch, page), { replace: true });
  }, [complete, requestedPage, page, location, urlSearch, navigate]);

  useEffect(() => {
    if (previousPageRef.current !== requestedPage) {
      previousPageRef.current = requestedPage;
      if (skipPageScrollRef.current) {
        skipPageScrollRef.current = false;
        return;
      }
      requestAnimationFrame(() => {
        resultsRef.current?.scrollIntoView({ block: "start" });
        resultsRef.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
      });
    }
  }, [requestedPage]);

  const matchingSupplyOffers = useMemo(() => {
    if (searchMode === "vin" || (category && category !== "hydraulic-pumps")) return [];
    return supplyPumpOffers.filter(offer =>
      (!brand || offer.brands.includes(brand.toLowerCase())) &&
      catalogMatchesQuery({ title: offer.name, fitment: null, sku: "", tags: offer.tags }, deferredQuery)
    );
  }, [brand, category, deferredQuery, searchMode]);

  // A query-string category refines brand/model pages without replacing their
  // canonical context. On the general catalogue it still opens the existing
  // category results flow used by the filters.
  const landingCategoryId = routeCategory || (!routeBrand && !routeModel ? category : "");
  const categoryLanding = translatedRoot?undefined:catalogCategoryLandings.find((item) => item.id === landingCategoryId);
  const categorySeo = categorySeoContent(categoryLanding?.id);
  const parentLanding = catalogCategoryLandings.find(item => item.id === categoryLanding?.parentId);
  const childLandings = catalogCategoryLandings.filter(item => item.parentId === (parentLanding?.id || categoryLanding?.id) && item.parentId);
  const selectionGuide = categorySelectionGuide(categoryLanding?.id) || brandSelectionGuide(routeBrand?.slug);
  const landingPath = categoryLanding
    ? `/catalog/category/${categoryLanding.id}`
    : routeBrand
      ? catalogBrandFilterHref(routeBrand.slug)
      : routeModel
        ? `/catalog/model/${routeModel.slug}`
        : "/catalog";
  const landingTitle = categoryLanding?.title
    || (routeBrand ? routeBrand.title || tr("Запчасти {{0}} для спецтехники",{0:(routeBrand.name)}) : "")
    || (routeModel ? routeModel.brand === "JCB" ? tr("Каталог {{0}} {{1}}: запчасти и техника",{0:(routeModel.brand),1:(routeModel.label)}) : tr("Запчасти для {{0}} {{1}} {{2}}",{0:(routeModel.engine ? "двигателя" : "спецтехники"),1:(routeModel.brand),2:(routeModel.label)}) : "")
    || catalogHomeSeo.title;
  const landingDescription = categoryLanding?.description
    || (routeBrand ? routeBrand.description || tr("Каталог запчастей {{0}} для спецтехники. Подбор по OEM-номеру, модели и серийному номеру с проверкой совместимости до оплаты.",{0:(routeBrand.name)}) : "")
    || (routeModel ? routeModel.brand === "JCB" ? tr("Техника и запчасти {{0}} {{1}} в Казахстане. Подбор исполнения машины под задачу и деталей по OEM-номеру. Цена и срок по запросу.",{0:(routeModel.brand),1:(routeModel.label)}) : tr("Запчасти для {{0}} {{1}}: поиск по OEM-номеру и узлу, проверка исполнения и совместимости, поставка по Казахстану.",{0:(routeModel.brand),1:(routeModel.label)}) : "")
    || catalogHomeSeo.description;
  const isLandingPage = Boolean(categoryLanding || routeBrand || routeModel);
  const showResults = isLandingPage || Boolean(urlQuery) || (translatedRoot && Boolean(category));
  const showBrandVisual = (routeBrand?.slug === "danfoss" || routeBrand?.slug === "rexroth") && !urlQuery && requestedPage === 1;
  const showFeaturedVideo = /^\/catalog\/?$/.test(mainBasePath(location)) && !urlQuery && !searchCategory && requestedPage === 1;
  const hasActiveProductFilters = Boolean(deferredQuery || brand || routeBrand || routeModel);
  const expectedResultCount = !complete && category && !hasActiveProductFilters
    ? Math.max(filteredProducts.length, categoryStats[category]?.count || 0)
    : filteredProducts.length;
  const isFullIndexLoading = !complete;

  useEffect(() => {
    if (!complete || !showResults) return;
    const trackingKey = `${landingPath}:${page}:${deferredQuery}`;
    if (trackedLandingRef.current === trackingKey) return;
    trackedLandingRef.current = trackingKey;
    trackCatalogEvent("view_item_list", {
      item_list_id: landingPath,
      item_list_name: categoryLanding?.id || routeBrand?.slug || routeModel?.slug || "catalog",
      catalog_result_count: filteredProducts.length,
      catalog_language: language,
      items: pageProducts.map(catalogAnalyticsItem),
    });
  }, [categoryLanding?.id, complete, filteredProducts, landingPath, language, routeBrand?.slug, routeModel?.slug, page, deferredQuery, showResults]);

  const scrollToResults = () => {
    window.requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const openWhatsApp = (event?: FormEvent) => {
    event?.preventDefault();
    if (!partQuery.trim() && !machineModel.trim() && !brand && !category) {
      setFormError(copy.emptyQuery);
      return;
    }

    setFormError("");
    const categoryName = selectedCategory?.[language] || copy.allCategories;
    const lines = [
      tr(copy.whatsappIntro),
      `${tr(ui.searchType)}: ${tr(activeSearchMode.label)}`,
      `${tr(copy.whatsappPart)}: ${partQuery.trim() || "-"}`,
      `${tr(copy.whatsappBrand)}: ${brand || "-"}`,
      `${tr(copy.whatsappModel)}: ${machineModel.trim() || "-"}`,
      `${tr(copy.whatsappCategory)}: ${tr(categoryName)}`,
      `${tr(ui.supplyType)}: ${[deliveryChoice, supplyOption].filter(Boolean).map(label=>tr(label)).join(", ") || "-"}`,
      tr(copy.whatsappPhoto),
    ];
    trackCatalogEvent("catalog_whatsapp_click", {
      catalog_source: "catalog_search",
      search_mode: searchMode,
      landing_id: landingPath,
      category_id: category || "all",
      brand_selected: Boolean(brand),
      has_part_query: Boolean(partQuery.trim()),
      has_machine_model: Boolean(machineModel.trim()),
      supply_option_selected: Boolean(supplyOption),
    });
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
  };

  const searchCatalog = (event: FormEvent) => {
    event.preventDefault();
    if (!partQuery.trim() && !machineModel.trim() && !brand && !category) {
      setFormError(copy.emptyQuery);
      return;
    }
    if (searchMode === "vin") {
      openWhatsApp();
      return;
    }
    setFormError("");
    const submittedQuery = `${partQuery} ${machineModel}`.trim().toLowerCase();
    const submittedResultCount = filterProducts(submittedQuery).length;
    const analyticsParams = catalogSearchAnalyticsParams({
      searchMode,
      landingId: landingPath,
      categoryId: category || "all",
      brandSelected: Boolean(brand),
      partQuery,
      machineModel,
      resultCount: submittedResultCount,
    });
    trackCatalogEvent("catalog_search", analyticsParams);
    if (analyticsParams.search_term) {
      trackCatalogEvent("view_search_results", analyticsParams);
    }
    if (complete && !error && submittedResultCount === 0) {
      trackCatalogEvent("catalog_no_results", analyticsParams);
    }
    const submittedText = `${partQuery} ${machineModel}`.trim();
    const brandLanding = catalogBrandLandings.find((item) => item.name === brand);
    const rootFilter=new URLSearchParams();
    if(submittedText)rootFilter.set('q',submittedText);
    if(category)rootFilter.set('category',category);
    const filterSearch=rootFilter.toString();
    const destination = translatedRoot&&!brandLanding
      ? `/catalog${filterSearch?'?'+filterSearch:''}`
      : routeBrand
      ? catalogBrandFilterHref(routeBrand.slug, submittedText, category, urlSearch)
      : category
        ? catalogSearchHref(submittedText, category)
        : brandLanding
        ? catalogBrandFilterHref(brandLanding.slug, submittedText, '', urlSearch)
        : catalogSearchHref(submittedText);
    setPartQuery(submittedText);
    setMachineModel("");
    const next=mainSearchHref(destination,currentMainLocale(),urlSearch);
    if(currentMainLocale()!=='ru'&&!mainPagePaths.includes(mainLocalePath(next).path)){
      window.location.assign(next);
      return;
    }
    navigate(next);
    window.setTimeout(scrollToResults, 0);
  };

  const isPumpCategory = categoryLanding?.id === "hydraulic-pumps" || (translatedRoot&&category==='hydraulic-pumps');
  const catalogResults = showResults && (
    <div
      id="catalog-results"
      ref={resultsRef}
      className={isPumpCategory ? undefined : "mt-12 border-t border-white/10 pt-8"}
      aria-live="polite"
      data-result-count={filteredProducts.length}
      data-expected-count={expectedResultCount}
      data-index-complete={complete ? "true" : "false"}
      data-visible-count={pageProducts.length}
      data-page={page}
    >
      {!isPumpCategory && <PumpSupplyOffers offers={matchingSupplyOffers} language={language} />}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 tabIndex={-1} className="font-bebas text-3xl font-bold uppercase tracking-wide md:text-4xl">{tr(!isPumpCategory && matchingSupplyOffers.length ? pumpSupplyLabels[language].more : copy.resultsTitle)}</h2>
          {selectedCategory && <p className="mt-1 text-sm font-medium text-[#795809]">{tr(selectedCategory[language])}</p>}
        </div>
        {!loading && !error && (
          <p className="aca-page-summary" role={isFullIndexLoading ? "status" : undefined}>
            {tr(isFullIndexLoading
              ? expectedResultCount > filteredProducts.length
                ? catalogProgressLabel(filteredProducts.length, expectedResultCount, language)
                : copy.loadingProducts
              : visibleProductsLabel(pageStart, pageProducts.length, filteredProducts.length, language))}
          </p>
        )}
      </div>
      <ProductResults
        copy={matchingSupplyOffers.length ? { ...copy, noResults: pumpSupplyLabels[language].empty } : copy}
        language={language}
        tilePumps={isPumpCategory}
        products={pageProducts}
        activeCategory={category || undefined}
        total={complete ? filteredProducts.length : expectedResultCount}
        loading={loading || (!complete && (requestedPage > 1 || filteredProducts.length === 0))}
        error={error}
        retry={retry}
        onNameplate={complete && !error && !filteredProducts.length && !matchingSupplyOffers.length && urlQuery.trim() && partQuery.trim() === urlQuery.trim() && deferredQuery === `${partQuery} ${machineModel}`.trim().toLowerCase() ? () => openWhatsApp() : undefined}
      />
      {complete && !error && <CatalogPagination page={page} pages={pages} href={localizedHref(pageHref)} language={language} />}
      {isPumpCategory && <PumpSupplyOffers offers={matchingSupplyOffers} language={language} />}
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[#101010] text-white font-roboto" data-catalog-landing={isLandingPage ? "true" : undefined}>
      <SEO
        title={tr(landingTitle)}
        description={tr(landingDescription)}
        keywords="запчасти для спецтехники Казахстан, OEM запчасти, поиск по VIN, гидронасос купить, гидромотор, CAT, Komatsu, Hitachi"
        canonical={landingPath}
        noIndex={Boolean(urlQuery || (translatedRoot&&searchCategory) || (params.categoryId && !categoryLanding) || (params.brandSlug && !routeBrand) || (params.modelSlug && !routeModel) || (complete && isLandingPage && filteredProducts.length === 0 && matchingSupplyOffers.length === 0))}
        schema={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: landingTitle,
          description: landingDescription,
          url: `https://acahydraulic.kz${landingPath}/`,
          inLanguage: ["ru-KZ", "kk-KZ", "en"],
          about: "Запчасти для гидравлических систем и спецтехники",
          mainEntity: showResults ? {
            "@type": "ItemList",
            // The first paint contains verified stock rows, not the full index.
            numberOfItems: complete ? filteredProducts.length : pageProducts.length,
            itemListElement: pageProducts.map((product, index) => ({
              "@type": "ListItem",
              position: pageStart + index + 1,
              url: `https://acahydraulic.kz${product.stockPath || `/catalog/${product.handle}/`}`,
              name: catalogProductName(product, language),
            })),
          } : {
            "@type":"ItemList",
            name:tr(copy.categoriesTitle),
            numberOfItems:catalogSections.length,
            itemListElement:catalogSections.map((section,index)=>({
              "@type":"ListItem",position:index+1,name:tr(section[language]),
              url:`https://acahydraulic.kz${localizedHref(`/catalog/#section-${section.id}`)}`,
            })),
          },
        }}
        breadcrumbs={isLandingPage ? [{ name: "Каталог запчастей", url: "/catalog" }, ...(parentLanding ? [{ name: parentLanding.title, url: `/catalog/category/${parentLanding.id}/` }] : []), { name: landingTitle, url: landingPath }] : [{ name: "Каталог запчастей", url: "/catalog" }]}
      />

      <header className="aca-catalog-header relative z-50 border-b border-white/10 bg-[#101010]/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-[1600px] items-center justify-between gap-4 px-4 py-3">
          <SiteHomeLink className="flex items-center gap-3" aria-label="ACA Hydraulic">
            <span className="flex h-7 gap-[3px]" aria-hidden="true">
              <span className="w-2.5 bg-[#FFC000]" />
              <span className="flex flex-col justify-between">
                <span className="h-3 w-2.5 bg-[#FFC000]" />
                <span className="h-3 w-2.5 bg-[#FFC000]" />
              </span>
            </span>
            <span className="flex flex-col leading-none">
              <strong className="text-lg tracking-wide">ACA</strong>
              <span className="mt-0.5 text-[11px] tracking-wider">HYDRAULIC</span>
            </span>
          </SiteHomeLink>

          <nav className="aca-desktop-nav" aria-label={tr(copy.pageTitle)}>
            <a href="#categories-title">{tr(copy.categoriesTitle)}</a>
            <a href="#catalog-search">{tr(language === "ru" ? "Подбор запчасти" : language === "kz" ? "Бөлшек іріктеу" : "Parts search")}</a>
            <a href="tel:+77714177925">+7 (771) 417-79-25</a>
            <a className="aca-desktop-whatsapp" href={localizedHref(`https://wa.me/${WHATSAPP_NUMBER}`)} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <CartButton />
              {isMainCatalog ? <CatalogLanguageControl /> : <CatalogLanguageControl language={language} onChange={setLegacyLanguage} />}
          </div>
        </div>
      </header>

      <main id="catalog-top" data-pump-landing={isPumpCategory ? "true" : undefined}>
        <section className="aca-catalog-hero overflow-hidden border-b border-white/10 bg-[#151515]" data-catalog-entry={showFeaturedVideo ? "true" : undefined} data-aca-visual-brand={showBrandVisual ? routeBrand?.slug : undefined}>
          <div className="aca-catalog-hero-inner mx-auto max-w-[1600px] px-4 py-7 md:py-11">
            <SiteHomeLink className="mb-5 inline-flex items-center gap-2 text-sm text-gray-300 hover:text-[#FFC000]">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {tr(copy.backToService)}
            </SiteHomeLink>

            {showBrandVisual && <ACALandingVisual variant="pumps" language={language}>
                    <h1>{tr(landingTitle)}</h1>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-gray-200 md:text-base">{`${tr(language === "ru" ? "Поставка под заказ." : language === "kz" ? "Тапсырыс бойынша." : "Supplied to order.")} ${tr(landingDescription)}`}</p>
                    <a href="#catalog-search" className="mt-3 inline-flex min-h-11 items-center rounded bg-[#FFC000] px-4 text-sm font-bold text-black hover:bg-[#E6AC00]">
                      {tr(language === "ru" ? "Подобрать насос" : language === "kz" ? "Сорғыны іріктеу" : "Find a pump")}
                    </a>
                  </ACALandingVisual>}

            <div className="aca-catalog-lead grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-stretch">
              <div className="aca-catalog-search-column">
                <div
                  className={showFeaturedVideo ? "aca-catalog-featured-heading" : undefined}
                  lang={showFeaturedVideo ? (language === "kz" ? "kk" : language) : undefined}
                >
                  {!showBrandVisual && (
                  <div className={`max-w-3xl${isLandingPage ? " aca-landing-heading" : ""}${showFeaturedVideo ? " aca-catalog-featured-intro" : ""}`}>
                    <h1 className="font-bebas text-4xl font-bold uppercase leading-tight tracking-wide md:text-6xl">
                      {tr(isLandingPage ? landingTitle : copy.pageTitle)}
                    </h1>
                  {!showFeaturedVideo && (<p className="mt-3 max-w-2xl text-base leading-relaxed text-gray-300 md:text-lg">{tr(isLandingPage ? `${language === "ru" ? "Поставка под заказ." : language === "kz" ? "Тапсырыс бойынша." : "Supplied to order."} ${landingDescription}` : copy.pageDescription)}</p>)}
                  </div>
                  )}
                  {showFeaturedVideo && <CatalogFeaturedVideo language={language} />}
                </div>
            {showFeaturedVideo && (
              <nav className="aca-fast" aria-labelledby="popular-brands">
                <div>
                  <h2 id="popular-brands">{tr({ru:"Популярные бренды", kz:"Танымал брендтер", en:"Popular brands"}[language])}</h2>
                  <a href="#catalog-brands">{tr({ru:"Все бренды", kz:"Барлығы", en:"All brands"}[language])} →</a>
                </div>
                <div className="aca-makes">
                  {[
                    ["Dana Spicer", "/dana-spicer/", "dana"],
                    ["Carraro", "/catalog/brand/carraro/", "carraro"],
                    ["Rexroth", "/catalog/brand/rexroth", "bosch"],
                    ["Parker", "/catalog/brand/parker", "parker"],
                    ["Kawasaki", "/catalog/brand/kawasaki", "kawasaki"],
                    ["Danfoss", "/catalog/brand/danfoss", "danfoss"],
                    ["Eaton", "/catalog/brand/eaton", "eaton"],
                    ["Cummins", "/catalog/brand/cummins", "cummins"],
                  ].map(([name, href, logo]) => (
                    <a key={name} href={localizedHref(href)} data-make={name}>
                      <img src={`/catalog-assets/brands/${logo}.webp`} alt={tr(name === "Rexroth" ? "Bosch Rexroth" : name)} />
                    </a>
                  ))}
                </div>
              </nav>
            )}
                {categoryLanding?.id === "gear-pumps" && <NshPumpSelection language={language} />}

                <div className="aca-catalog-mode-switch mt-6 flex gap-2 overflow-x-auto pb-1" aria-label={tr(ui.searchType)}>
                  {ui.searchModes.map((item) => {
                    const active = searchMode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSearchMode(item.id as SearchMode);
                          setFormError("");
                        }}
                        aria-pressed={active}
                        className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-bold transition-colors ${
                          active ? "border-[#FFC000] bg-[#FFC000] text-black" : "border-white/15 bg-[#0e0e0e] text-gray-200 hover:border-white/35"
                        }`}
                      >
                        {tr(item.label)}
                      </button>
                    );
                  })}
                </div>

                <form id="catalog-search" onSubmit={searchCatalog} className="mt-3 rounded-xl border border-white/15 bg-[#0d0d0d] p-4 shadow-[0_18px_55px_rgba(0,0,0,0.28)] md:p-5" noValidate>
                  <label className="grid gap-2 text-sm font-medium text-white">
                    {tr(activeSearchMode.label)}
                    <span className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#FFC000]" aria-hidden="true" />
                      <input
                        value={partQuery}
                        onChange={(event) => { setPartQuery(event.target.value); resetPage(); }}
                        placeholder={tr(activeSearchMode.placeholder)}
                        inputMode="search"
                        className="min-h-14 w-full rounded-lg border border-white/20 bg-[#181818] py-3 pl-11 pr-3 text-base font-medium text-white placeholder:text-gray-500 focus:border-[#FFC000] focus:outline-none"
                      />
                    </span>
                  </label>

                  {searchMode !== "vin" && partQuery.trim().length >= 2 && deferredQuery === `${partQuery} ${machineModel}`.trim().toLowerCase() && (
                    <section aria-label={tr(language === "ru" ? "Быстрые результаты поиска" : "Quick search results")} className="mt-2 overflow-hidden rounded-lg border border-white/15 bg-[#181818]">
                      {matchingSupplyOffers.map(offer => <Link key={offer.id} href={localizedHref(`${pumpCasePath}#${offer.caseAnchor}`)} className="flex min-h-16 items-center gap-3 border-b border-white/10 p-3 hover:bg-white/5">
                      <img src={`/media/pump-cases/${offer.image}`} alt="" width={44} height={44} className="h-11 w-11 rounded object-contain" />
                      <span className="min-w-0"><span className="block text-sm text-white">{tr(offer.name)}</span><span className="mt-1 block text-xs text-[#FFC000]">{tr(offer.price || pumpSupplyLabels[language].quote)} · {tr(pumpSupplyLabels[language].details)}</span></span>
                    </Link>)}
                    {filteredProducts.slice(0, 5).map((product) => product.stockPath ? (
                      <a key={product.id} href={localizedHref(product.stockPath)} className="flex min-h-16 items-center gap-3 border-b border-white/10 p-3 hover:bg-white/5">
                        {product.imageUrl && <img src={product.imageUrl} alt="" width={44} height={44} className="h-11 w-11 rounded object-contain" />}
                        <span><span className="line-clamp-2 text-sm text-white">{tr(product.title)}</span>
                          <span className="block text-xs text-[#FFC000]">{tr(product.available ? catalogQuickSearchStatus(product, copy, language) : copy.checkAvailability)}</span>
                        </span>
                      </a>
                    ) : (
                        <Link key={product.id} href={localizedHref(`/catalog/${product.handle}`)} className="flex min-h-16 items-center gap-3 border-b border-white/10 p-3 last:border-0 hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFC000]">
                          {product.imageUrl && <img src={product.imageUrl} alt="" width={44} height={44} loading="lazy" className="h-11 w-11 rounded bg-white object-contain" />}
                          <span className="min-w-0"><span className="line-clamp-2 text-sm text-white">{tr(catalogProductName(product, language))}</span><span className="mt-1 block text-xs text-[#FFC000]">{tr(catalogQuickSearchStatus(product, copy, language))}</span></span>
                        </Link>
                      ))}
                      {filteredProducts.length === 0 && matchingSupplyOffers.length === 0 && <p className="p-3 text-sm text-gray-400">{tr(error ? copy.loadError : loading || !complete ? copy.loadingProducts : copy.noResults)}</p>}
                    </section>
                  )}

                  <button
                    type="button"
                    onClick={() => setFiltersOpen((open) => !open)}
                    aria-expanded={filtersOpen}
                    aria-controls="catalog-refine-fields"
                    className="aca-refine-toggle mt-3 hidden min-h-11 w-full items-center justify-between rounded border border-gray-300 bg-white px-3 text-sm font-bold text-gray-800"
                  >
                    <span className="inline-flex items-center gap-2"><SlidersHorizontal className="h-4 w-4" aria-hidden="true" />{tr(language === "ru" ? "Уточнить поиск" : language === "kz" ? "Іздеуді нақтылау" : "Refine search")}</span>
                    <span className="text-xs text-gray-500">{tr([brand, category, machineModel].filter(Boolean).length || "")}</span>
                  </button>

                  <div id="catalog-refine-fields" className="aca-refine-fields mt-4 grid grid-cols-2 gap-3 md:grid-cols-3" data-open={filtersOpen ? "true" : "false"}>
                    <label className="grid gap-2 text-xs font-medium text-gray-300 md:text-sm">
                      {tr(copy.brandLabel)}
                      <select
                        value={brand}
                        onChange={(event) => {
                          if (routeCategory) loadComplete();
                          setBrand(event.target.value);
                          setCategory("");
                          resetPage();
                        }}
                        className="min-h-11 min-w-0 rounded border border-white/20 bg-[#181818] px-2 text-sm text-white focus:border-[#FFC000] focus:outline-none"
                      >
                        <option value="">{tr(copy.brandPlaceholder)}</option>
                        {supportedBrands.map((item) => <option key={item}>{tr(item)}</option>)}
                      </select>
                    </label>

                    <label className="grid gap-2 text-xs font-medium text-gray-300 md:text-sm">
                      {tr(copy.categoryLabel)}
                      <select
                        value={category}
                        onChange={(event) => {
                          const nextCategory = event.target.value;
                          if (routeCategory && nextCategory !== routeCategory) loadComplete();
                          setCategory(nextCategory);
                          if (routeBrand) {
                            navigate(catalogBrandFilterHref(routeBrand.slug, partQuery, nextCategory), { replace: true });
                          } else {
                            setBrand("");
                            resetPage();
                          }
                        }}
                        className="min-h-11 min-w-0 rounded border border-white/20 bg-[#181818] px-2 text-sm text-white focus:border-[#FFC000] focus:outline-none"
                      >
                        <option value="">{tr(copy.allCategories)}</option>
                        {catalogSections.map(section => <optgroup key={section.id} label={tr(section[language])}>{section.categories.map(id => partCategories.find(item => item.id === id)!).map(item => <option key={item.id} value={item.id}>{tr(item[language])}</option>)}</optgroup>)}
                      </select>
                    </label>

                    <label className="col-span-2 grid gap-2 text-xs font-medium text-gray-300 md:col-span-1 md:text-sm">
                      {tr(copy.modelLabel)}
                      <input
                        value={machineModel}
                        onChange={(event) => { setMachineModel(event.target.value); resetPage(); }}
                        placeholder={tr(copy.modelPlaceholder)}
                        className="min-h-11 min-w-0 rounded border border-white/20 bg-[#181818] px-3 text-sm text-white placeholder:text-gray-500 focus:border-[#FFC000] focus:outline-none"
                      />
                    </label>
                  </div>
              {showFeaturedVideo && (
                <fieldset className="aca-wishes">
                  <legend>{tr({ru:"Пожелания для подбора в WhatsApp",kz:"WhatsApp арқылы таңдау",en:"Preferences for WhatsApp"}[language])}</legend>
                  <div>
                    {({ru:["В наличии","Под заказ","Оригинал","Аналоги"],kz:["Қоймада","Тапсырыс","Түпнұсқа","Балама"],en:["In stock","To order","Original","Alternatives"]}[language]).map((label, i) => {
                      const active = (i < 2 ? deliveryChoice : supplyOption) === label;
                      const select = i < 2 ? setDeliveryChoice : setSupplyOption;
                      return <button key={label} type="button" aria-pressed={active} onClick={() => select(active ? "" : label)}>{tr(label)}</button>;
                    })}
                  </div>
                </fieldset>
              )}
                  <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="submit"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#FFC000] px-5 font-extrabold text-black transition-colors hover:bg-[#E6AC00] active:translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC000]"
                    >
                      <Search className="h-5 w-5" aria-hidden="true" />
                      {tr(searchMode === "vin" ? ui.whatsappPick : ui.catalogSearch)}
                    </button>
                    <button
                      type="button"
                      onClick={() => openWhatsApp()}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#FFC000]/50 bg-[#FFC000]/5 px-5 font-bold text-[#FFD24A] transition-colors hover:bg-[#FFC000]/10"
                    >
                      <MessageCircle className="h-5 w-5" aria-hidden="true" />
                      {tr(ui.whatsappPick)}
                    </button>
                  </div>

              {(!showFeaturedVideo || searchMode === "vin") && (<p className="mt-3 text-sm leading-relaxed text-gray-400">{tr(searchMode === "vin" ? ui.vinNote : copy.helper)}</p>)}
                  {formError && <p className="mt-3 text-sm font-medium text-[#FFD24A]" role="alert">{tr(formError)}</p>}
                </form>
              </div>
              <aside className="aca-desktop-promo" aria-label={tr(ui.promoTitle)}>
                {showFeaturedVideo ? (
                  <div className="aca-catalog-entry-links">
                    <a href={localizedHref(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(ui.promos[0].text)}`)} target="_blank" rel="noopener noreferrer" aria-label={tr(ui.promos[0].text)}>
                      <Boxes aria-hidden="true" />
                      <span><strong>{tr(ui.promos[0].title)}</strong><small>{tr(ui.promos[0].eyebrow)} · {tr(ui.promos[0].badge)}</small></span>
                      <ChevronRight aria-hidden="true" />
                    </a>
                    <a href="#catalog-delivery">
                      <Truck aria-hidden="true" />
                      <span><strong>{tr(copy.deliveryTitle)}</strong></span>
                      <ChevronRight aria-hidden="true" />
                    </a>
                  </div>
                ) : (
                  <>
                    <a className="aca-desktop-banner" href={localizedHref(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(ui.promos[0].text)}`)} target="_blank" rel="noopener noreferrer" aria-label={tr(ui.promos[0].text)}>
                      <img src="/catalog-assets/promo-first-order.jpg" width="900" height="300" alt={tr(ui.promos[0].text)} fetchPriority="high" />
                    </a>
                    <a className="aca-desktop-banner" href="#catalog-delivery" aria-label={tr(copy.deliveryTitle)}>
                      <img src="/catalog-assets/promo-china-delivery.jpg" width="900" height="300" alt={tr(copy.deliveryTitle)} loading="eager" decoding="async" />
                    </a>
                  </>
                )}
                <div className="aca-promo-proof" aria-label={tr(language === "ru" ? "Преимущества каталога" : language === "kz" ? "Каталог артықшылықтары" : "Catalogue benefits")}>
                  <div>
                    <strong>{tr((productCount || products.length) > 0 ? (productCount || products.length).toLocaleString(language === "en" ? "en-US" : "ru-RU") : "10 000+")}</strong>
                    <span>{tr(language === "ru" ? "позиций в каталоге" : language === "kz" ? "каталогтағы позиция" : "catalogue items")}</span>
                  </div>
                  <div>
                    <strong>OEM / VIN</strong>
                    <span>{tr(language === "ru" ? "проверка совместимости" : language === "kz" ? "сәйкестікті тексеру" : "fitment verification")}</span>
                  </div>
                  <div>
                    <strong>KZ</strong>
                    <span>{tr(language === "ru" ? "доставка по Казахстану" : language === "kz" ? "Қазақстанға жеткізу" : "delivery nationwide")}</span>
                  </div>
                </div>
                {showFeaturedVideo && <DesktopCatalogMenu language={language} />}
              </aside>
            </div>

            {!showFeaturedVideo && <div className="aca-supply-panel mt-6 rounded-xl border border-white/10 bg-[#0d0d0d] p-4 md:p-5">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-white md:text-lg">{tr(ui.supplyTitle)}</h2>
                  <p className="mt-1 text-sm text-gray-400">{tr(ui.supplyText)}</p>
                </div>
                {supplyOption && (
                  <button type="button" onClick={() => setSupplyOption("")} className="text-xs font-semibold text-[#FFC000] hover:text-[#FFD24A]">
                    {tr(ui.showAll)}
                  </button>
                )}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
                {ui.supplyOptions.map((item, index) => {
                  const Icon = [ShieldCheck, Boxes, Truck, Check][index];
                  const active = supplyOption === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setSupplyOption(active ? "" : item)}
                      aria-pressed={active}
                      className={`flex min-h-16 items-center gap-2 rounded-lg border px-3 text-left text-xs font-bold transition-colors md:text-sm ${
                        active ? "border-[#FFC000] bg-[#FFC000] text-black" : "border-white/10 bg-[#151515] text-gray-200 hover:border-[#FFC000]/50"
                      }`}
                    >
                      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                      {tr(item)}
                    </button>
                  );
                })}
              </div>
            </div>}
          </div>
        </section>

        <section className="aca-catalog-content mx-auto max-w-[1600px] px-4 py-10 md:py-14" aria-labelledby="categories-title">
            {isPumpCategory && catalogResults}
            {!isLandingPage && catalogResults}
          <div className={`flex flex-wrap items-end justify-between gap-3${isPumpCategory ? " mt-12" : ""}`}>
            <div className={isPumpCategory ? "sr-only" : undefined}>
              <h2 id="categories-title" className="font-bebas text-3xl font-bold uppercase tracking-wide md:text-4xl">{tr(isLandingPage ? landingTitle : copy.categoriesTitle)}</h2>
              <p className="mt-2 max-w-2xl leading-relaxed text-gray-400">
                {tr(isLandingPage
                  ? language === "ru"
                    ? "Товары раздела показаны ниже. Для другого узла вернитесь ко всем категориям."
                    : language === "kz"
                      ? "Бөлім тауарлары төменде көрсетілген. Басқа торап үшін барлық санаттарға оралыңыз."
                      : "Products in this section are shown below. Return to all categories to choose another section."
                  : ui.categoriesHint)}
              </p>
            </div>
            {isLandingPage ? (
              <Link
                href={localizedHref(catalogSearchHref(partQuery))}
                data-catalog-back
                className="inline-flex min-h-11 items-center gap-2 rounded border border-gray-300 bg-white px-4 text-sm font-bold text-gray-800 hover:border-[#FFC000] hover:text-[#8a6100]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {tr(copy.categoriesTitle)}
              </Link>
            ) : (
              matchingSupplyOffers.length > 0 && <button type="button" onClick={scrollToResults} className="min-h-11 text-sm font-bold text-[#8a6100] underline underline-offset-4">{tr(pumpSupplyLabels[language].title)}</button>
            )}
          </div>

          {showFeaturedVideo && (
            <div id="transmission-brands" className="mb-4 flex scroll-mt-32 flex-wrap items-center gap-3">
              <strong>{tr({ru:"Трансмиссия",kz:"Трансмиссия",en:"Transmission"}[language])}</strong>
              <a className="rounded border px-3 py-3" href={localizedHref("/dana-spicer/")}>Dana Spicer</a>
              <a className="rounded border px-3 py-3" href={localizedHref("/catalog/brand/carraro/")}>Carraro</a>
              <a className="rounded border px-3 py-3" href={localizedHref("/catalog/category/final-drives")}>{tr({ru:"Редукторы хода",kz:"Жүріс редукторлары",en:"Final drives"}[language])}</a>
            </div>
          )}
          <nav className="aca-section-nav" aria-label={tr(language === "ru" ? "Разделы запчастей" : language === "kz" ? "Бөлшектер бөлімдері" : "Parts departments")}>
            <a href={localizedHref("/catalog/?q=Склад")}><PackageCheck aria-hidden="true" />{tr({ru:"Склад запчастей",kz:"Қоймадағы бөлшектер",en:"Stock parts"}[language])}</a>
          {!showFeaturedVideo && <><a href={localizedHref("/dana-spicer/")}>Dana Spicer</a>
            <a href={localizedHref("/catalog/brand/carraro/")}>Carraro</a></>}
            {catalogSections.map(section => {
              const Icon = sectionIcons[section.id as keyof typeof sectionIcons];
              return <a key={section.id} href={localizedHref(isLandingPage ? `/catalog/#section-${section.id}` : `#section-${section.id}`)} aria-current={activeSection?.id === section.id ? "location" : undefined}><Icon aria-hidden="true" />{tr(section[language])}</a>;
            })}
          </nav>
          {childLandings.length > 0 && <nav className="aca-section-nav" aria-label={tr("Подразделы двигателя")} data-engine-hierarchy>
            {parentLanding && <Link href={localizedHref("/catalog/category/engine-fuel/")}>{tr(partCategories.find(item => item.id === 'engine-fuel')?.[language])}</Link>}
            {childLandings.map(child => <Link key={child.id} href={localizedHref(`/catalog/category/${child.id}/`)} aria-current={child.id === categoryLanding?.id ? 'page' : undefined}>
              {tr(partCategories.find(item => item.id === child.id)?.[language] || child.title)} · {tr(categoryStats[child.id]?.count ?? 0)}
            </Link>)}
          </nav>}
          {!isLandingPage && catalogSections.map(section => {
            const SectionIcon = sectionIcons[section.id as keyof typeof sectionIcons];
            return <section key={section.id} id={`section-${section.id}`} className="aca-category-section" aria-labelledby={`section-title-${section.id}`} data-catalog-section={section.id}>
              <div className="aca-category-section-heading"><SectionIcon aria-hidden="true" /><div><h3 id={`section-title-${section.id}`}>{tr(section[language])}</h3><p>{tr(section.description[language])}</p></div></div>
              <div className="aca-category-grid">
            {section.categories.map(id => partCategories.find(item => item.id === id)!).map((item, index) => {
              const Icon = categoryIcons[item.id];
              const stat = categoryStats[item.id];
              const imageUrl = categoryImageOverrides[item.id] || stat?.imageUrl;
              return (
                <Fragment key={item.id}>
                  {section.id === "engines" && index === 0 && (
                    <Link
                      href={localizedHref("/parts/engines-complete/")}
                      onClick={() => trackCatalogEvent("complete_engine_category_click", { source: "catalog-category-grid", language })}
                      className="aca-category-card aca-engine-category-card"
                      data-complete-engine-category
                    >
                      <span className="aca-category-media">
                        <img
                          src="/catalog-assets/complete-engine-category.webp"
                          alt={tr("Новый комплектный двигатель для спецтехники")}
                          width="640"
                          height="640"
                          loading="lazy"
                        />
                        <Cog className="aca-category-fallback" aria-hidden="true" />
                      </span>
                      <span className="aca-category-copy">
                        <span className="aca-category-label">{tr(completeEngineCategoryCopy[language].title)}</span>
                        <span className="aca-category-count">{tr(completeEngineCategoryCopy[language].subtitle)}</span>
                      </span>
                      <ChevronRight className="aca-category-arrow" aria-hidden="true" />
                    </Link>
                  )}
                  <Link
                    href={localizedHref(catalogSearchHref(partQuery, item.id))}
                    className="aca-category-card"
                  >
                    <span className="aca-category-media">
                      <Icon className="aca-category-fallback" aria-hidden="true" />
                      {imageUrl && (
                        <img
                          key={imageUrl}
                          src={categoryThumbnail(imageUrl)}
                          alt=""
                          width="240"
                          height="160"
                          loading="lazy"
                          decoding="async"
                          onError={(event) => { event.currentTarget.style.display = "none"; }}
                        />
                      )}
                    </span>
                    <span className="aca-category-copy">
                      <span className="aca-category-label">{tr(item[language])}</span>
                      <span className="aca-category-count">
                        {tr(categoryCountLabel(stat?.count || 0, language))}
                      </span>
                    </span>
                    <ChevronRight className="aca-category-arrow" aria-hidden="true" />
                  </Link>

                </Fragment>
              );
            })}
              </div>
            </section>;
          })}
          {isLandingPage && activeSection && <nav className="aca-sibling-categories" aria-label={tr(activeSection[language])}>
            {activeSection.id === "engines" && <Link href={localizedHref("/parts/engines-complete/")}>{tr(completeEngineCategoryCopy[language].title)}</Link>}
            {activeSection.categories.map(id => partCategories.find(item => item.id === id)!).map(item => <Link key={item.id} href={localizedHref(routeBrand ? catalogBrandFilterHref(routeBrand.slug, partQuery, item.id) : catalogSearchHref(partQuery, item.id))} aria-current={category === item.id ? "page" : undefined}>{tr(item[language])}</Link>)}
          </nav>}
          {categoryLanding?.id === "hydraulic-pumps" && <PumpBrandNavigation source="hydraulic-pumps" className="mt-6" />}
          {routeBrand && <BrandPumpShowcase brandSlug={routeBrand.slug} activeCategory={category} />}
          {!isLandingPage && (
            <aside className="aca-mobile-promos" aria-label={tr(ui.promoTitle)}>
              <a href={localizedHref(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(ui.promos[0].text)}`)} target="_blank" rel="noopener noreferrer" aria-label={tr(ui.promos[0].text)}>
                <img src="/catalog-assets/promo-first-order.jpg" width="900" height="300" alt={tr(ui.promos[0].text)} loading="lazy" decoding="async" />
              </a>
              <a href="#catalog-delivery" aria-label={tr(copy.deliveryTitle)}>
                <img src="/catalog-assets/promo-china-delivery.jpg" width="900" height="300" alt={tr(copy.deliveryTitle)} loading="lazy" decoding="async" />
              </a>
            </aside>
          )}
          {isLandingPage && selectionGuide && (
            <section className="mt-6 rounded-lg border border-gray-300 bg-white p-4 md:p-5" data-catalog-selection-guide>
              <h2 className="text-lg font-bold text-[#17242b]">{tr(selectionGuide.heading)}</h2>
              <details className="mt-2">
                <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium text-[#795809] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFC000]">{tr("Проверка перед заказом и полезные ссылки")}</summary>
                <p className="mt-3 max-w-5xl leading-relaxed text-gray-700">{tr(selectionGuide.text)}</p>
                {selectionGuide.sections?.map(({ title, text }) => (
                  <div key={title} className="mt-4 max-w-5xl">
                    <h3 className="font-bold text-[#17242b]">{tr(title)}</h3>
                    <p className="mt-2 leading-relaxed text-gray-700">{tr(text)}</p>
                  </div>
                ))}
                <nav className="mt-4" aria-label={tr("Подбор, диагностика и связанные запчасти")}>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {selectionGuide.links.map(({ href, label }) => (
                      <li key={href}><Link href={localizedHref(href)} className="inline-flex min-h-11 items-center text-sm text-[#795809] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFC000]">{tr(label)}</Link></li>
                    ))}
                  </ul>
                </nav>
              </details>
            </section>
          )}
            {isLandingPage && <>{!isPumpCategory && catalogResults}</>}

          {isLandingPage && (
            <section className="aca-landing-intro mt-12 border-l-2 border-[#FFC000] bg-[#151515] p-5 md:p-7" aria-label={tr("О разделе каталога")}>
              <h2 className="text-xl font-bold text-white">{tr(landingTitle)}</h2>
              <p className="mt-3 max-w-5xl leading-relaxed text-gray-300">{tr(categoryLanding?.intro || routeBrand?.intro || landingDescription)}</p>
              <p className="mt-3 max-w-5xl text-sm leading-relaxed text-gray-400">{tr("Цена, наличие и срок подтверждаются после проверки OEM-номера, модели, серийного номера и исполнения детали.")}</p>
              {categorySeo && (
                <div className="mt-6 grid gap-5 border-t border-white/10 pt-5 lg:grid-cols-[1.1fr_0.9fr]">
                  <div>
                    <h3 className="text-lg font-bold text-white">{tr("Как подобрать запчасть без ошибки")}</h3>
                    <p className="mt-2 leading-relaxed text-gray-300">{tr(categorySeo.selection)}</p>
                    <p className="mt-3 text-sm leading-relaxed text-gray-400">{tr("Также ищут:") + " "}{tr(categorySeo.queries.join(" · "))}.</p>
                    {categoryLanding?.id === "hydraulic-pumps" && (
                      <nav className="mt-4 grid gap-2 text-sm text-[#FFC000] underline" aria-label={tr("Подтверждённые кейсы поставки насосов")}>
                        <Link href={localizedHref("/cases/cat-432e-postavka-gidronasosa-267-2755/")}>{tr("CAT 432E: продажа насоса 267-2755")}</Link>
                        <Link href={localizedHref("/cases/xcmg-xz200-ustanovka-gidronasosa-803001730/")}>{tr("XCMG XZ200: поставка и установка насоса 803001730")}</Link>
                      </nav>
                    )}
                  </div>
                  <div className="grid gap-2" aria-label={tr("Частые вопросы по подбору")}>
                    <details className="rounded border border-white/10 bg-[#0f0f0f] p-4">
                      <summary className="cursor-pointer font-bold text-white">{tr("Какие данные нужны для подбора?")}</summary>
                      <p className="mt-2 text-sm leading-relaxed text-gray-400">{tr(categorySeo.selection)}</p>
                    </details>
                    <details className="rounded border border-white/10 bg-[#0f0f0f] p-4">
                      <summary className="cursor-pointer font-bold text-white">{tr("Как подтверждается совместимость?")}</summary>
                      <p className="mt-2 text-sm leading-relaxed text-gray-400">{tr("Сопоставляем OEM-номер, модель и серийный номер техники, исполнение и фотографии узла. Совпадение только по внешнему виду не считается подтверждением.")}</p>
                    </details>
                    <details className="rounded border border-white/10 bg-[#0f0f0f] p-4">
                      <summary className="cursor-pointer font-bold text-white">{tr("Когда будут известны цена и срок?")}</summary>
                      <p className="mt-2 text-sm leading-relaxed text-gray-400">{tr("После проверки номера и комплектации уточняем доступный вариант поставки, актуальную цену и срок. До сверки эти данные не фиксируем.")}</p>
                    </details>
                  </div>
                </div>
              )}
            </section>
          )}
        </section>

        <section className="border-y border-white/10 bg-[#151515]">
          <div className="mx-auto grid max-w-[1600px] gap-10 px-4 py-12 md:grid-cols-[1.05fr_0.95fr] md:py-16">
          <div id="catalog-brands" className="scroll-mt-28">
              <h2 className="font-bebas text-3xl font-bold uppercase tracking-wide md:text-4xl">{tr(copy.brandsTitle)}</h2>
              <p className="mt-3 max-w-xl leading-relaxed text-gray-400">{tr(copy.brandsDescription)}</p>
              <div className="mt-7 flex flex-wrap gap-2">
                {supportedBrands.map((item) => {
                  const landing = catalogBrandLandings.find((brandItem) => brandItem.name === item);
                  const count = landing ? brandStats.get(landing.slug) || 0 : 0;
                  if (complete && count === 0) {
                    return <span key={item} className="min-h-10 rounded border border-white/10 bg-[#0e0e0e] px-4 py-2 text-sm font-semibold text-gray-500">{tr(item)} {" " + tr("· по запросу")}</span>;
                  }
                  return (
                    <Link
                      key={item}
                      href={localizedHref(routeBrand?.name === item || !landing ? catalogSearchHref(partQuery) : catalogBrandFilterHref(landing.slug, partQuery, '', urlSearch))}
                      aria-current={routeBrand?.name === item ? "page" : undefined}
                      className={`min-h-10 rounded border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC000] ${
                        routeBrand?.name === item ? "border-[#FFC000] bg-[#FFC000] text-black" : "border-white/15 bg-[#0e0e0e] text-gray-200 hover:border-white/35"
                      }`}
                    >
                      {tr(item)}{tr(count ? ` · ${count}` : "")}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="border-l-2 border-[#FFC000] bg-[#0e0e0e] p-6 md:p-8">
              <h2 className="font-bebas text-3xl font-bold uppercase tracking-wide">{tr(copy.processTitle)}</h2>
              <ol className="mt-6 grid gap-5">
                {copy.process.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-relaxed text-gray-300 md:text-base">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#FFC000]" aria-hidden="true" />
                    {tr(item)}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {(complete || directorySeed) && navigationModels.length > 0 && <CatalogDirectory
          home={!isLandingPage}
          models={navigationModels}
          brands={catalogBrandLandings.map(item => ({ ...item, count: brandStats.get(item.slug) || 0 })).filter(item => item.count > 0)}
        />}

          {!isLandingPage && <section className="mx-auto max-w-[1600px] border-t border-gray-200 bg-white px-4 py-10 text-[#111827]" aria-labelledby="catalog-sections-title">
            <h2 id="catalog-sections-title" className="text-xl font-bold">{tr("Что нужно для точного подбора")}</h2>
            <p className="mt-3 max-w-4xl leading-relaxed text-gray-700">{tr(catalogHomeSeo.selection)}</p>
            <a className="mt-4 inline-block font-semibold underline" href={localizedHref("/parker/")}>{tr("Parker Hannifin — насосы, гидромоторы и комплектующие")}</a>
            <nav aria-label={tr("Все разделы каталога")} className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {catalogCategoryLandings.map(item => <Link key={item.id} href={localizedHref(`/catalog/category/${item.id}/`)} className="flex min-h-11 items-center text-sm text-[#8a6100] underline underline-offset-4">{tr(item.title)}</Link>)}
            </nav>
          </section>}

        <section id="catalog-delivery" className="mx-auto max-w-[1600px] px-4 py-12 md:py-16">
          <div className="grid gap-4 md:grid-cols-2">
            <article className="rounded border border-white/10 bg-[#151515] p-6">
              <Truck className="h-7 w-7 text-[#FFC000]" aria-hidden="true" />
              <h2 className="mt-5 text-xl font-bold">{tr(copy.deliveryTitle)}</h2>
              <p className="mt-3 leading-relaxed text-gray-400">{tr(copy.deliveryText)}</p>
              <Link href={localizedHref("/delivery-and-returns/")} className="mt-3 inline-flex min-h-11 items-center text-[#8a6100] underline">{tr(language === "ru" ? "Доставка, оплата и возврат" : language === "kz" ? "Жеткізу, төлем және қайтару" : "Delivery, payment and returns")}</Link>
            </article>
            <article className="rounded border border-white/10 bg-[#151515] p-6">
              <ShieldCheck className="h-7 w-7 text-[#FFC000]" aria-hidden="true" />
              <h2 className="mt-5 text-xl font-bold">{tr(copy.qualityTitle)}</h2>
              <p className="mt-3 leading-relaxed text-gray-400">{tr(copy.qualityText)}</p>
            </article>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-6 border border-[#FFC000]/45 bg-[#FFC000]/5 p-6 md:flex-row md:items-center md:p-8">
            <div>
              <h2 className="font-bebas text-3xl font-bold uppercase tracking-wide">{tr(copy.requestTitle)}</h2>
              <p className="mt-2 max-w-2xl leading-relaxed text-gray-300">{tr(copy.requestDescription)}</p>
              <p className="mt-2 text-sm text-gray-500">{tr(copy.requestNote)}</p>
            </div>
            <button
              type="button"
              onClick={() => openWhatsApp()}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded bg-[#FFC000] px-6 font-bold text-black hover:bg-[#E6AC00] active:translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC000]"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              {tr(copy.requestButton)}
            </button>
          </div>
        </section>
      </main>

      <nav className="aca-mobile-nav" aria-label={tr(copy.pageTitle)}>
        <a href="#categories-title"><Boxes aria-hidden="true" /><span>{tr(copy.allCategories)}</span></a>
        <a href="#catalog-delivery"><Truck aria-hidden="true" /><span>{tr(copy.deliveryTitle)}</span></a>
        <a className="aca-mobile-whatsapp" href={localizedHref(`https://wa.me/${WHATSAPP_NUMBER}`)} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" /><span>WhatsApp</span></a>
        <a href="tel:+77714177925"><Wrench aria-hidden="true" /><span>{tr(language === "ru" ? "Поддержка" : language === "kz" ? "Қолдау" : "Support")}</span></a>
      </nav>

      <footer className="border-t border-white/10 bg-[#090909]">
        <div className="mx-auto max-w-[1600px] px-4 pt-6"><PaymentTrustFooter language={language} /></div>
        <div className="mx-auto flex max-w-[1600px] flex-col gap-5 px-4 py-8 text-sm text-gray-400 md:flex-row md:items-center md:justify-between">
          <div>
            <strong className="text-white">ACA Hydraulic</strong>
            <p className="mt-1">{tr("Астана, трасса Астана-Караганда, 81")}</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <a href="tel:+77714177925" className="font-semibold text-[#FFC000] hover:text-[#FFD24A]">+7 (771) 417-79-25</a>
            <a href={localizedHref(`https://wa.me/${WHATSAPP_NUMBER}`)} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#FFC000] hover:text-[#FFD24A]">WhatsApp</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

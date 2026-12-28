import {tr,localizedHref} from '@/lib/mainText';
import merchantPumps from "@shared/merchant-pumps.json";
import { catalogOfferHasConfirmedSupply, catalogProductImageIsPlaceholder, catalogProductIsHydraulicPump, catalogProductName } from "@shared/catalog-product-seo.mjs";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "@/components/MainLink";
import { ChevronRight, MessageCircle, Package, SearchX, ShoppingCart } from "lucide-react";

import type { CatalogCopy, CatalogLanguage } from "@/content/partsCatalog";
import { partCategories } from "@/content/partsCatalog";
import { useCart } from "@/contexts/CartContext";
import { cartItemFromProduct } from "@/lib/cart";
import type { CatalogIndexProduct } from "@/types/catalog";
import "./pump-catalog-simple.css";
import { pumpCatalogPresentation } from "@/lib/pumpCatalogPresentation";

type ProductResultsProps = {
  copy: CatalogCopy;
  language: CatalogLanguage;
  products: CatalogIndexProduct[];
  activeCategory?: string;
  tilePumps?: boolean;
  total: number;
  loading: boolean;
  error: boolean;
  retry: () => void;
  onNameplate?: () => void;
};

const WHATSAPP_NUMBER = "77714177925";

function formatKzt(value: number, language: CatalogLanguage) {
  const amount = new Intl.NumberFormat(language === "en" ? "en-US" : "ru-RU", {
    maximumFractionDigits: 0,
  }).format(value);
  return `${amount} ₸`;
}

function formatPrice(product: CatalogIndexProduct, copy: CatalogCopy, language: CatalogLanguage) {
  if (product.minPriceKzt === null) return copy.priceOnRequest;

  if (product.maxPriceKzt !== null && product.maxPriceKzt > product.minPriceKzt) {
    return `${formatKzt(product.minPriceKzt, language)} — ${formatKzt(product.maxPriceKzt, language)}`;
  }

  return `${(product.approvedSale || product.ownerSale) ? "" : `${tr(copy.fromPrice)} `}${formatKzt(product.minPriceKzt, language)}`;
}

function productCode(product: CatalogIndexProduct, activeCategory: string | undefined, language: CatalogLanguage) {
  const categoryId = activeCategory || product.category;
  const category = partCategories.find((item) => item.id === categoryId);
  if (category) return category[language];
  const usefulTag = product.tags.find((tag) => /\d/.test(tag) && tag.length <= 26);
  return usefulTag || categoryId;
}

function ProductImage({ product, name }: { product: CatalogIndexProduct; name: string }) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(product.imageUrl) && !failed;

  return (
    <div className={"aca-product-media relative aspect-square w-full overflow-hidden bg-white" + (product.catalogImagePresentation === "full-width" ? " aca-full-width-tile-media" : "")}>
      {showImage ? (
        <img
          src={product.imageUrl || ""}
          alt={tr(name)}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer-when-downgrade"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.035]"
        />
      ) : (
        <div className="grid h-full w-full place-items-center bg-[radial-gradient(circle_at_50%_40%,#fff,#f4f4f4)] text-gray-400">
          <div className="text-center">
            <Package className="mx-auto h-12 w-12" aria-hidden="true" />
            <span className="mt-2 block text-xs font-semibold text-gray-500">{tr("Фото по запросу")}</span>
            <span className="mt-1 block text-[10px] font-medium text-gray-400">ACA Hydraulic</span>
          </div>
        </div>
      )}
    </div>
  );
}

function PumpThumb({ product, language }: { product: CatalogIndexProduct; language: CatalogLanguage }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={"aca-pump-thumb" + (product.catalogImagePresentation === "full-width" ? " aca-full-width-tile-media" : "")}>
      {product.imageUrl && !failed && !catalogProductImageIsPlaceholder(product) ? (
        <img src={product.imageUrl} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />
      ) : (
        <span>{tr(language === "ru" ? "Фото по запросу" : language === "kz" ? "Фото сұрау бойынша" : "Photo on request")}</span>
      )}
    </div>
  );
}

function PumpResults({ products, copy, language, tilePumps }: Pick<ProductResultsProps, "products" | "copy" | "language" | "tilePumps">) {
  return <div className={tilePumps ? "aca-pump-rows aca-pump-tiles" : "aca-pump-rows"}>
    {products.map(product => {
      const info = pumpCatalogPresentation(product, language);
      const ids = Array.from(new Set([info.oem, product.sku].filter(Boolean)));
      return <Link href={localizedHref(`/catalog/${product.handle}/`)} className={"aca-pump-row" + (product.catalogImagePresentation === "full-width" ? " aca-full-width-tile" : "")} key={product.id} data-pump-result={product.id}>
        <PumpThumb product={product} language={language} />
        <div>
          <h3>{tr(info.title)}</h3>
          {info.machine && <p className="aca-pump-fitment">{tr(info.machine)}</p>}
          {ids.length > 0 && <p>{tr(ids.join(" · "))}</p>}
        </div>
        <p className="aca-pump-row-price">{tr(formatPrice(product, copy, language))}</p>
        <ChevronRight className="aca-pump-row-chevron h-4 w-4" aria-hidden="true" />
      </Link>;
    })}
  </div>;
}

export function ProductResults({ copy, language, products, activeCategory, tilePumps, total, loading, error, retry, onNameplate }: ProductResultsProps) {
  const { addItem } = useCart();
  const failure = error && (
    <div className="mt-8 border border-[#FFC000]/40 bg-[#FFC000]/5 p-6 text-gray-200" role="alert">
      {tr(products.length ? { ru: "Показана только загруженная часть каталога.", kz: "Каталогтың тек жүктелген бөлігі көрсетілді.", en: "Only the loaded part of the catalogue is shown." }[language] : copy.loadError)}
      <button type="button" onClick={retry} className="ml-3 font-semibold text-[#FFC000] underline">{ tr({ ru: "Повторить", kz: "Қайталау", en: "Try again" }[language]) }</button>
    </div>
  );
  if (error && !products.length) return failure;
  if (loading && !error) {
    return <div className="mt-8 min-h-40 border border-white/10 bg-[#151515] p-6 text-gray-300" role="status">{tr(copy.loadingProducts)}</div>;
  }
  if (total === 0) {
    return (
      <div className="mt-8 flex min-h-48 flex-col items-center justify-center border border-white/10 bg-[#151515] p-6 text-center">
        <SearchX className="h-8 w-8 text-[#FFC000]" aria-hidden="true" />
        <p className="mt-4 max-w-xl text-gray-300">{tr(copy.noResults)}</p>
        {onNameplate && <button type="button" onClick={onNameplate} className="mt-4 bg-[#FFC000] px-4 py-2 font-bold text-black">{ tr({ ru: "Подобрать по шильдику", kz: "Тақтайша бойынша таңдау", en: "Match by nameplate" }[language]) }</button>}
      </div>
    );
  }

  if (activeCategory === "hydraulic-pumps" || (products.length > 0 && products.every(catalogProductIsHydraulicPump))) {
    return <>{tr(failure)}<PumpResults products={products} copy={copy} language={language} tilePumps={tilePumps} /></>;
  }

  return (
    <>
      {tr(failure)}
      <div className="aca-product-grid mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product) => {
          if (product.stockPath) {
            const status = product.available ? copy.inStock : copy.checkAvailability;
            return <article key={product.id} className="aca-product-card flex min-w-0 flex-col overflow-hidden rounded-lg border border-white/10 bg-[#151515] hover:border-[#FFC000]/55">
              <a href={localizedHref(product.stockPath)} className="flex h-full flex-col" aria-label={tr(product.title)}>
                {product.imageUrl && <img className="h-48 w-full object-contain" src={product.imageUrl} alt={tr(product.title)} loading="lazy" />}
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <strong className="text-sm text-[#FFC000]">{tr(product.sku)}</strong>
                  <h3 className="break-words font-bold text-white">{tr(product.title)}</h3>
                  <span className="mt-auto text-sm text-gray-300">{tr(status)} · {tr(copy.priceOnRequest)}</span>
                  <span className="font-semibold text-[#FFC000]">{tr({ru:"Открыть карточку",kz:"Тауарды көру",en:"View part"}[language])} →</span>
                </div>
              </a>
            </article>;
          }
          const productName = catalogProductName(product, language);
          const inStock = product.ownerInventory?.availability === "in_stock";
          const confirmedSupply = catalogOfferHasConfirmedSupply(merchantPumps.products.find(offer => offer.handle === product.handle));
          const visibleTags = product.tags.slice(0, 2);
          const whatsappText = encodeURIComponent(tr('Здравствуйте! Интересует запчасть: {{0}}\n{{1}}/catalog/{{2}}',{0:productName,1:window.location.origin,2:product.handle}));
          return (
            <article
              key={product.id}
              className={"aca-product-card group flex min-w-0 flex-col overflow-hidden rounded-lg border border-white/10 bg-[#151515] shadow-[0_12px_35px_rgba(0,0,0,0.22)] transition duration-200 hover:-translate-y-0.5 hover:border-[#FFC000]/55 hover:shadow-[0_16px_45px_rgba(0,0,0,0.32)]" + (product.catalogImagePresentation === "full-width" ? " aca-full-width-tile" : "")}
            >
              <Link href={localizedHref(`/catalog/${product.handle}`)} className="relative block" aria-label={tr(productName)}>
                <ProductImage product={product} name={productName} />
                <div className="aca-product-code absolute left-2 top-2 max-w-[70%] truncate rounded-full border border-black/10 bg-black/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white backdrop-blur sm:left-3 sm:top-3 sm:text-[11px]">
                  {tr(productCode(product, activeCategory, language))}
                </div>
                <div
                  className={`absolute right-2 top-2 rounded-full border px-2 py-1 text-[10px] font-bold backdrop-blur sm:right-3 sm:top-3 sm:text-[11px] ${
                    inStock || confirmedSupply
                      ? "border-[#FFC000]/50 bg-black/75 text-[#FFD24A]"
                      : "border-white/20 bg-black/70 text-gray-300"
                  }`}
                >
                  {tr(inStock ? copy.inStock : confirmedSupply ? copy.available : copy.checkAvailability)}
                </div>
              </Link>

              <div className="flex flex-1 flex-col p-3 sm:p-5">
                <h3 className="line-clamp-3 min-h-[3.8rem] text-sm font-semibold leading-snug text-white sm:min-h-[4.4rem] sm:text-base">
                  <Link href={localizedHref(`/catalog/${product.handle}`)} className="transition-colors hover:text-[#FFC000]">
                    {tr(productName)}
                  </Link>
                </h3>

                <div className="aca-product-fitment mt-3 min-h-[3.4rem] border-l-2 border-[#FFC000]/70 pl-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#795809] sm:text-[11px]">
                    {tr(copy.fitmentLabel)}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-gray-400 sm:text-xs sm:leading-[1.15rem]">
                    {tr(product.fitment || copy.fitmentUnknown)}
                  </p>
                </div>

                {visibleTags.length > 0 && (
                  <div
                    className="mt-3 hidden flex-wrap gap-1.5 sm:flex"
                    aria-label={tr(language === "ru" ? "Теги товара" : language === "kz" ? "Тауар белгілері" : "Product tags")}
                  >
                    {visibleTags.map((tag) => (
                      <span key={tag} className="max-w-full truncate rounded border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] text-gray-400">
                        {tr(tag)}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-auto pt-4 sm:pt-5">
                  <p className="text-base font-extrabold leading-tight text-[#795809] sm:text-xl">
                    {tr(formatPrice(product, copy, language))}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        addItem(cartItemFromProduct(product));
                        toast.success(tr(language === "ru" ? "Товар добавлен в корзину" : language === "kz" ? "Тауар себетке қосылды" : "Added to cart"));
                      }}
                      className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded bg-[#FFC000] px-3 text-sm font-extrabold text-black transition-colors hover:bg-[#E6AC00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC000]"
                    >
                      <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                      {tr(language === "ru" ? "В корзину" : language === "kz" ? "Себетке" : "Add to cart")}
                    </button>
                    <Link
                      href={localizedHref(`/catalog/${product.handle}`)}
                      className="inline-flex min-h-11 items-center justify-center gap-1 rounded border border-white/15 bg-[#0f0f0f] px-2 text-xs font-bold text-white transition-colors hover:border-[#FFC000] hover:text-[#FFC000] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC000] sm:text-sm"
                    >
                      {tr(copy.viewPart)}
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <a
                      href={localizedHref(`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappText}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-aca-contact-event="catalog_whatsapp_click"
                      data-aca-contact-source="product_card"
                      data-aca-item-id={product.id}
                      data-aca-item-category={activeCategory || product.category}
                      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded border border-gray-300 bg-white px-2 text-xs font-bold text-gray-800 transition-colors hover:border-[#b97800] hover:text-[#8a6100] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b97800] sm:text-sm"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

import {
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Link, useLocation, useSearch } from "wouter";
import { toast } from "sonner";
import merchantPumps from "@shared/merchant-pumps.json";
import guides from "@shared/catalog-brand-selection-guides.json";
import {
  brandCatalogs,
  brandCatalogPath,
  brandFacets,
  brandFilterHref,
  brandKindLabels,
  brandProductHref,
  brandProductKind,
  brandCardReferences,
  brandViewForPath,
  selectBrandProducts,
  type BrandCatalog,
} from "@shared/brand-catalog.mjs";
import {
  catalogOfferHasConfirmedSupply,
  catalogProductImageIsPlaceholder,
  catalogProductName,
} from "@shared/catalog-product-seo.mjs";
import {
  CATALOG_PAGE_SIZE,
  catalogPage,
  catalogPageHref,
} from "@shared/catalog-pagination.mjs";
import { catalogCopy } from "@/content/partsCatalog";
import { useCart } from "@/contexts/CartContext";
import { cartItemFromProduct } from "@/lib/cart";
import { BrandDraftContext, useBrandCatalog } from "@/lib/brandCatalog";
import {
  catalogAnalyticsItem,
  catalogSearchAnalyticsParams,
  trackCatalogEvent,
} from "@/lib/catalogAnalytics";
import type { CatalogIndexProduct } from "@/types/catalog";
import { CatalogPagination } from "./CatalogPagination";
import {
  usesTransmissionInquiry,
  transmissionInquiryMessage,
} from "@shared/transmission-inquiry.mjs";

const money = (value: number) =>
  `${new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(value)} ₸`;
export function brandCardPrice(product: CatalogIndexProduct) {
  if (product.minPriceKzt === null) return catalogCopy.ru.priceOnRequest;
  if (product.maxPriceKzt !== null && product.maxPriceKzt > product.minPriceKzt)
    return `${money(product.minPriceKzt)} — ${money(product.maxPriceKzt)}`;
  return `${product.approvedSale || product.ownerSale ? "" : `${catalogCopy.ru.fromPrice} `}${money(product.minPriceKzt)}`;
}
function BrandCard({
  product,
  brand,
}: {
  product: CatalogIndexProduct;
  brand: BrandCatalog;
}) {
  const [failed, setFailed] = useState(false);
  const { addItem } = useCart();
  const name = catalogProductName(product, "ru");
  const kind = brandProductKind(product, brand);
  const code = product.mpn || product.sku;
  const references = brandCardReferences(product);
  // Long selection caveats remain on the detail page, outside the compact grid.
  const fitment =
    product.fitment &&
    product.fitment.length <= 100 &&
    !/не заявлена|не подтверждена|для подбора/i.test(product.fitment)
      ? product.fitment
      : null;
  const shortName =
    (
      {
        pumps: brand.kind === "hydraulics" ? "Гидронасос" : "Насос",
        motors: "Гидромотор",
        axles: "Мост в сборе",
        valves: (product.categories || [product.category]).includes(
          "main-control-valves"
        )
          ? "Гидрораспределитель"
          : "Клапан",
      } as Record<string, string>
    )[kind] ||
    name
      .split(/[,;—]/)[0]
      .replace(code, "")
      .replace(/^\s*[-·]\s*|\s*[-·]\s*$/g, "")
      .trim()
      .match(/^[\u0400-\u04FF\s/()–-]+/)?.[0]
      .trim()
      .replace(/\s+(?:для|к|с|на|от)$/i, "") ||
    brandKindLabels[kind];
  const status = product.stockPath
    ? product.available
      ? catalogCopy.ru.inStock
      : catalogCopy.ru.checkAvailability
    : product.ownerInventory?.availability === "in_stock"
      ? catalogCopy.ru.inStock
      : catalogOfferHasConfirmedSupply(
            merchantPumps.products.find(
              offer => offer.handle === product.handle
            )
          )
        ? catalogCopy.ru.available
        : catalogCopy.ru.checkAvailability;
  const ProductLink = product.stockPath ? "a" : Link;
  const rexroth = brand.slug === "rexroth";
  const imageLabel = product.catalogImageLabel;
  // Keep series/packaging labels honest. The actual-product caption remains on
  // the detail page, without a redundant white strip in Rexroth's small cards.
  const showImageLabel = imageLabel && !(rexroth && imageLabel === "Реальное фото товара");
  return (
    <article
      className={"aca-brand-card" + (product.catalogImagePresentation === "full-width" ? " aca-brand-card--full-photo" : "")}
      data-brand-product={product.id}
      data-product-kind={kind}
    >
      <ProductLink
        href={brandProductHref(product)}
        className="aca-brand-card__link"
        aria-label={`${name}. ${code}`}
      >
        <div
          className="aca-brand-card__media"
          data-image-failed={failed || undefined}
          data-image-kind={rexroth && imageLabel && /иллюстрация|схема/i.test(imageLabel) ? "illustration" : undefined}
        >
          {product.imageUrl &&
          !failed &&
          !catalogProductImageIsPlaceholder(product) ? (
            <img
              src={product.imageUrl}
              alt={name}
              width="320"
              height="240"
              loading="lazy"
              decoding="async"
              onError={() => setFailed(true)}
            />
          ) : (
            <span>Фото по запросу</span>
          )}
          {showImageLabel && (
            <small>{imageLabel}</small>
          )}
        </div>
        <div className="aca-brand-card__text">
          <h3>{code}</h3>
          <p className="aca-brand-card__name">
            {shortName.replace(/(гидротранс)(форматор)/gi, "$1\u00ad$2")}
          </p>
          {references.length > 0 && (
            <p className="aca-brand-card__model">{references.join(" · ")}</p>
          )}
          {fitment && <p className="aca-brand-card__model">{fitment}</p>}
          {product.sku && product.sku !== code && (
            <p className="aca-brand-card__sku">Арт. {product.sku}</p>
          )}
          <p className="aca-brand-card__price">{brandCardPrice(product)}</p>
          <p className="aca-brand-card__status">{status}</p>
        </div>
      </ProductLink>
      {product.stockPath ? (
        <a className="aca-brand-card__action" href={brandProductHref(product)}>
          Подробнее
        </a>
      ) : (
        <button
          className="aca-brand-card__action"
          type="button"
          aria-label={`В корзину: ${code}`}
          onClick={() => {
            addItem(cartItemFromProduct(product));
            toast.success("Товар добавлен в корзину");
          }}
        >
          В корзину
        </button>
      )}
    </article>
  );
}
export default function BrandCatalogSection({
  slug,
  compact = false,
}: {
  slug: string;
  compact?: boolean;
}) {
  const [path] = useLocation();
  const configured = brandCatalogs.find(item => item.slug === slug);
  const brand = configured ? brandViewForPath(configured, path) : undefined;
  return brand ? <BrandProducts brand={brand} compact={compact} /> : null;
}
function BrandProducts({
  brand,
  compact,
}: {
  brand: BrandCatalog;
  compact: boolean;
}) {
  const search = useSearch();
  const [, navigate] = useLocation();
  const data = useBrandCatalog(brand);
  const params = new URLSearchParams(search);
  const query = params.get("q") || "";
  const initialDraft = useContext(BrandDraftContext);
  const [draft, setDraft] = useState(initialDraft ?? query);
  const previousQuery = useRef(query);
  useEffect(() => {
    if (previousQuery.current === query) return;
    previousQuery.current = query;
    setDraft(query);
  }, [query]);
  const matches = useMemo(
    () => selectBrandProducts(data.products, brand, search),
    [data.products, brand, search]
  );
  const filtered = Boolean(
    query ||
      params.get("category") ||
      params.get("type") ||
      params.get("sort") ||
      catalogPage(search) > 1
  );
  const total = data.complete
    ? matches.length
    : filtered
      ? 0
      : (data.seed?.total ?? matches.length);
  const pages = Math.max(1, Math.ceil(total / CATALOG_PAGE_SIZE));
  const page = Math.min(catalogPage(search), pages);
  const visible = matches.slice(
    (page - 1) * CATALOG_PAGE_SIZE,
    page * CATALOG_PAGE_SIZE
  );
  const facets = data.complete
    ? brandFacets(data.products, brand)
    : data.seed?.facets || [];
  const links = data.complete
    ? data.products.map(product => ({
        href: brandProductHref(product),
        name: catalogProductName(product, "ru"),
      }))
    : data.seed?.links || [];
  const guide = (
    guides as Record<
      string,
      {
        heading: string;
        text: string;
        links: { href: string; label: string }[];
      }
    >
  )[brand.slug];
  const tracked = useRef("");
  useEffect(() => {
    if (
      !data.complete ||
      tracked.current === `${brandCatalogPath(brand)}:${search}`
    )
      return;
    tracked.current = `${brandCatalogPath(brand)}:${search}`;
    trackCatalogEvent("view_item_list", {
      item_list_id: brandCatalogPath(brand),
      item_list_name: brand.slug,
      catalog_result_count: total,
      catalog_language: "ru",
      items: visible.map(catalogAnalyticsItem),
    });
  }, [data.complete, brand.slug, search, total, visible]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (data.complete) {
      const resultCount = selectBrandProducts(
        data.products,
        brand,
        brandFilterHref(brand, search, { q: draft.trim() }).split("?")[1] || ""
      ).length;
      const analytics = catalogSearchAnalyticsParams({
        searchMode: "brand",
        landingId: brand.slug,
        categoryId: params.get("category") || "",
        brandSelected: true,
        partQuery: draft,
        machineModel: "",
        resultCount,
      });
      trackCatalogEvent("catalog_search", analytics);
      if (draft.trim()) trackCatalogEvent("view_search_results", analytics);
      if (!resultCount) trackCatalogEvent("catalog_no_results", analytics);
    }
    navigate(brandFilterHref(brand, search, { q: draft.trim() }));
  };
  if (
    compact &&
    !data.products.length &&
    (data.complete || data.seed?.total === 0)
  )
    return null;
  return (
    <section
      className={`aca-brand-products${compact ? " aca-brand-products--embedded" : ""}`}
      id="brand-products"
      data-brand-catalog={brand.slug}
      aria-labelledby="brand-products-title"
    >
      <div className="aca-brand-products__heading">
        <h2 id="brand-products-title">Товары {brand.name}</h2>
        <span role="status">
          {data.complete || !filtered
            ? `${total.toLocaleString("ru-RU")} позиций`
            : "Ищем…"}
        </span>
      </div>
      <div className="aca-brand-controls">
        <form onSubmit={submit} role="search" id="catalog-search">
          <label htmlFor="brand-query">Артикул, OEM или модель</label>
          <div>
            <input
              id="brand-query"
              name="q"
              type="search"
              value={draft}
              onChange={event => setDraft(event.target.value)}
              placeholder={`Поиск в ${brand.name}`}
            />
            <button type="submit">Найти</button>
          </div>
        </form>
        <label className="aca-brand-sort">
          Сортировка
          <select
            value={params.get("sort") || "relevance"}
            onChange={event =>
              navigate(
                brandFilterHref(brand, search, {
                  sort:
                    event.target.value === "relevance"
                      ? ""
                      : event.target.value,
                })
              )
            }
          >
            <option value="relevance">По соответствию</option>
            <option value="sku">По артикулу</option>
            <option value="price-asc">Цена по возрастанию</option>
            <option value="price-desc">Цена по убыванию</option>
          </select>
        </label>
      </div>
      <nav
        className="aca-brand-filters"
        aria-label={`Тип продукции ${brand.name}`}
      >
        <Link
          href={brandFilterHref(brand, search, { type: "", category: "" })}
          aria-current={
            !params.get("type") && !params.get("category") ? "page" : undefined
          }
        >
          Все
        </Link>
        {facets.map(facet => (
          <Link
            key={facet.id}
            href={brandFilterHref(brand, search, {
              type: facet.id,
              category: "",
            })}
            aria-current={params.get("type") === facet.id ? "page" : undefined}
          >
            {facet.label}
            <span>{facet.count}</span>
          </Link>
        ))}
      </nav>
      {data.error && (
        <p role="alert" className="aca-brand-notice">
          Не удалось загрузить весь раздел.{" "}
          <button type="button" onClick={data.retry}>
            Повторить
          </button>
        </p>
      )}
      {!data.complete && filtered ? (
        <p className="aca-brand-notice" role="status">
          Загружаем результаты…
        </p>
      ) : visible.length ? (
        <div className="aca-brand-grid">
          {visible.map(product => (
            <BrandCard key={product.id} product={product} brand={brand} />
          ))}
        </div>
      ) : (
        <p className="aca-brand-notice">
          {data.complete
            ? "По этим параметрам товаров нет. Проверьте артикул или отправьте фото шильдика для подбора."
            : "Загружаем товары…"}
        </p>
      )}
      <CatalogPagination
        page={page}
        pages={pages}
        href={number =>
          catalogPageHref(brandCatalogPath(brand), search, number)
        }
      />
      {compact && (
        <Link className="aca-brand-catalog-link" href={brandCatalogPath(brand)}>
          Весь каталог {brand.name}
        </Link>
      )}
      <div className="aca-brand-help">
        <p>
          {usesTransmissionInquiry(brand.slug)
            ? "Не нашли нужную деталь? Пришлите фото шильдика моста или КПП, модель техники и город. Совместимость, цену и срок подтвердим перед заказом."
            : "Не нашли нужное исполнение? Пришлите фото шильдика и номер детали. Совместимость, цену и срок подтвердим перед заказом."}
        </p>
        <a
          data-aca-contact-event="catalog_whatsapp_click"
          data-aca-contact-source={`brand_${brand.slug}`}
          href={`https://wa.me/77714177925?text=${encodeURIComponent(
            usesTransmissionInquiry(brand.slug)
              ? transmissionInquiryMessage(brand.name, brandCatalogPath(brand), query)
              : `Здравствуйте! Нужен подбор ${brand.name}. Артикул / модель: . Страница: https://acahydraulic.kz${brandCatalogPath(brand)}`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Подобрать в WhatsApp
        </a>
      </div>
      {!compact && guide && (
        <details className="aca-brand-details">
          <summary>{guide.heading}</summary>
          <p>{guide.text}</p>
          <nav>
            {guide.links.map(link => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
        </details>
      )}
      {!compact && brand.overviewLinks && (
        <details className="aca-brand-details" data-brand-overview>
          <summary>Направления {brand.name}</summary>
          <nav>
            {brand.overviewLinks.map(link => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
        </details>
      )}
      {!compact && links.length > 0 && (
        <details className="aca-brand-details" data-brand-directory>
          <summary>
            Все позиции {brand.name} · {links.length}
          </summary>
          <nav aria-label={`Все товары ${brand.name}`}>
            {links.map(link => (
              <a data-brand-crawl key={link.href} href={link.href}>
                {link.name}
              </a>
            ))}
          </nav>
        </details>
      )}
      {!compact && data.related.length > 0 && (
        <details className="aca-brand-details" data-brand-related>
          <summary>Связанные разделы и модели</summary>
          <nav aria-label={`Разделы и модели ${brand.name}`}>
            {data.related.map(link => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
        </details>
      )}
    </section>
  );
}

import { Link, useLocation, useParams, useSearch } from "wouter";
import { MessageCircle } from "lucide-react";
import {
  brandCatalogs,
  brandCatalogPath,
  brandProductHref,
  selectBrandProducts,
  brandViewForPath,
} from "@shared/brand-catalog.mjs";
import { catalogPage, CATALOG_PAGE_SIZE } from "@shared/catalog-pagination.mjs";
import { catalogProductName } from "@shared/catalog-product-seo.mjs";
import ACALandingVisual from "@/components/ACALandingVisual";
import DanaSpicerHero from "@/components/DanaSpicerHero";
import { SEO } from "@/components/SEO";
import { CartButton } from "@/components/cart/CartButton";
import SiteHomeLink from "@/components/SiteHomeLink";
import BrandCatalogSection from "@/components/catalog/BrandCatalogSection";
import { useBrandCatalog } from "@/lib/brandCatalog";
import {
  usesTransmissionInquiry,
  transmissionInquiryMessage,
} from "@shared/transmission-inquiry.mjs";

export default function BrandCatalog({ slug }: { slug?: string }) {
  const params = useParams<{ brandSlug: string }>();
  const [path] = useLocation();
  const configured = brandCatalogs.find(
    item => item.slug === (slug || params.brandSlug)
  );
  const brand = configured ? brandViewForPath(configured, path) : undefined;
  return brand ? (
    <BrandPage brand={brand} />
  ) : (
    <>
      <SEO
        title="Бренд не найден"
        description="Откройте общий каталог ACA Hydraulic."
        noIndex
      />
      <main>
        <h1>Бренд не найден</h1>
        <Link href="/catalog/">Каталог запчастей</Link>
      </main>
    </>
  );
}
function BrandPage({ brand }: { brand: (typeof brandCatalogs)[number] }) {
  const search = useSearch();
  const data = useBrandCatalog(brand);
  const canonical = brandCatalogPath(brand);
  const query = new URLSearchParams(search).get("q")?.trim();
  const contactMessage = usesTransmissionInquiry(brand.slug)
    ? transmissionInquiryMessage(brand.name, canonical, query)
    : [
        `Здравствуйте! Нужен подбор ${brand.name}.`,
        query ? `Артикул / модель: ${query}` : "",
        `Страница: https://acahydraulic.kz${canonical}`,
      ]
        .filter(Boolean)
        .join("\n");
  const selected = selectBrandProducts(data.products, brand, search);
  const page = Math.min(
    catalogPage(search),
    Math.max(1, Math.ceil(selected.length / CATALOG_PAGE_SIZE))
  );
  const visible = selected.slice(
    (page - 1) * CATALOG_PAGE_SIZE,
    page * CATALOG_PAGE_SIZE
  );
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `https://acahydraulic.kz${canonical}#collection`,
    url: `https://acahydraulic.kz${canonical}`,
    name: brand.title,
    description: brand.description,
    inLanguage: "ru-KZ",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: data.complete
        ? selected.length
        : data.seed?.total || selected.length,
      itemListElement: visible.map((product, index) => ({
        "@type": "ListItem",
        position: (page - 1) * CATALOG_PAGE_SIZE + index + 1,
        url: `https://acahydraulic.kz${brandProductHref(product)}`,
        name: catalogProductName(product, "ru"),
      })),
    },
  };
  const heroCopy = (
    <>
      <p className="aca-brand-eyebrow">ACA Hydraulic · Казахстан</p>
      <h1>{brand.title}</h1>
      <p className="aca-brand-intro">{brand.intro}</p>
      <a className="aca-brand-hero-action" href="#catalog-search">
        {brand.heroAction || "Подобрать по артикулу"}
      </a>
    </>
  );
  return (
    <div className="aca-brand-page">
      <SEO
        title={brand.seoTitle || brand.title}
        description={brand.description}
        canonical={canonical}
        noIndex={Boolean(new URLSearchParams(search).get("q"))}
        schema={schema}
        breadcrumbs={[
          { name: "Каталог запчастей", url: "/catalog/" },
          { name: brand.name, url: canonical },
        ]}
      />
      <header className="aca-brand-header">
        <div className="aca-brand-shell">
          <SiteHomeLink className="aca-brand-logo" aria-label="ACA Hydraulic">
            <span className="flex h-7 gap-[3px]" aria-hidden="true">
              <span className="w-2.5 bg-[#FFC000]" />
              <span className="flex flex-col justify-between">
                <span className="h-3 w-2.5 bg-[#FFC000]" />
                <span className="h-3 w-2.5 bg-[#FFC000]" />
              </span>
            </span>
            <strong>
              ACA<small>HYDRAULIC</small>
            </strong>
          </SiteHomeLink>
          <nav aria-label="Навигация каталога">
            <Link href="/catalog/">Каталог</Link>
            <a href="#brand-products">Подбор запчасти</a>
            <a href="tel:+77714177925">+7 (771) 417-79-25</a>
          </nav>
          <a
            className="aca-brand-header__contact"
            aria-label={`Подбор ${brand.name} в WhatsApp`}
            href={`https://wa.me/77714177925?text=${encodeURIComponent(contactMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            data-aca-contact-event="catalog_whatsapp_click"
            data-aca-contact-source="brand_header"
          >
            <MessageCircle width="20" height="20" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
          <CartButton />
        </div>
      </header>
      <main className="aca-brand-shell">
        <nav className="aca-brand-breadcrumbs" aria-label="Хлебные крошки">
          <Link href="/">Главная</Link>
          <span aria-hidden="true">/</span>
          <Link href="/catalog/">Каталог</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{brand.name}</span>
        </nav>
        {brand.slug === "dana-spicer" ? (
          <DanaSpicerHero>{heroCopy}</DanaSpicerHero>
        ) : (
          <ACALandingVisual
            variant={brand.kind === "hydraulics" ? "pumps" : "repair"}
          >
            {heroCopy}
          </ACALandingVisual>
        )}
        <BrandCatalogSection slug={brand.slug} />
      </main>
      <footer className="aca-brand-footer">
        <div className="aca-brand-shell">
          <strong>ACA Hydraulic</strong>
          <nav aria-label="Информация">
            <Link href="/catalog/">Все бренды и модели</Link>
            <Link href="/delivery-and-returns/">Доставка и возврат</Link>
            <Link href="/contacts/">Контакты</Link>
            <Link href="/terms/">Условия</Link>
          </nav>
          <p>
            Астана, Караганда 81 ·{" "}
            <a href="tel:+77714177925">+7 (771) 417-79-25</a>
          </p>
        </div>
      </footer>
    </div>
  );
}

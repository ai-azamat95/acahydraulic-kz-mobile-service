import type { CatalogCopy, CatalogLanguage } from "@/content/partsCatalog";
import {tr} from './mainText';

type QuickSearchProduct = {
  ownerInventory?: {
    availability?: string;
  };
};

const preorderStatus: Record<CatalogLanguage, string> = {
  ru: "Под заказ · Проверить цену и срок",
  kz: "Тапсырыс бойынша · Баға мен мерзімді нақтылау",
  en: "To order · Confirm price and lead time",
};

export function catalogQuickSearchStatus(
  product: QuickSearchProduct,
  copy: Pick<CatalogCopy, "inStock" | "priceOnRequest">,
  language: CatalogLanguage
) {
  if (product.ownerInventory?.availability === "in_stock") {
    return `${tr(copy.inStock)} · ${tr(copy.priceOnRequest)}`;
  }

  return tr(preorderStatus[language]);
}

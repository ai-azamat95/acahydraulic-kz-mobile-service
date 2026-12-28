export type CatalogIndexProduct = {
  id: string;
  handle: string;
  stockPath?: string;
  legacyHandles?: string[];
  title: string;
  catalogTitle?: string;
  catalogSupplement?: string;
  catalogModifiedOn?: string;
  applicationBrand?: string;
  catalogDescription?: string;
  catalogSelection?: string;
  catalogPriceNote?: string;
  catalogQualityNote?: string;
  catalogImageCaption?: string;
  catalogImageLabel?: string;
  catalogImagePresentation?: "full-width";
  catalogVideos?: {
    src: string;
    poster: string;
    caption: string;
    width: number;
    height: number;
  }[];
  fitment: string | null;
  sku: string;
  brand?: string;
  model?: string;
  mpn?: string;
  category: string;
  categories?: string[];
  tags: string[];
  available: boolean;
  minPriceKzt: number | null;
  ownerInventory?: {
    availability: "in_stock";
    confirmedOn: string;
  };
  ownerEvidence?: {
    heading: string;
    facts: string[];
    photoCaption: string;
    photoAlt: string;
    selection: string;
  };
  ownerCase?: { confirmedOn: string; casePath: string };
  ownerSale?: { condition: "new"; confirmedOn: string; casePath: string };
  ownerProduct?: {
    condition: "new";
    confirmedOn: string;
    originCountry: string;
    shippingIncluded: boolean;
  };
  approvedSale?: {
    model: string;
    condition: "new";
    assembly: "complete";
    confirmedOn: string;
    deliveryMinDays: number;
    deliveryMaxDays: number;
    shippingFromUsdPerKg: number;
    defectResolution: "replacement-at-service-center";
    prepaymentPercent: number;
  };
  maxPriceKzt: number | null;
  imageUrl: string | null;
  chunk: number;
};

export type CatalogVariant = {
  id: string;
  title: string;
  sku: string;
  available: boolean;
  priceKzt: number | null;
  options: string[];
};

export type CatalogProduct = CatalogIndexProduct & {
  productType: string;
  variants: CatalogVariant[];
  gallery: string[];
};

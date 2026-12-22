export function catalogSearchHref(query: string, category?: string) {
  const path = category
    ? `/catalog/category/${encodeURIComponent(category)}`
    : "/catalog";
  return query.trim() ? `${path}?q=${encodeURIComponent(query.trim())}` : path;
}

export function catalogBrandFilterHref(
  brandSlug: string,
  query = "",
  category = "",
  currentSearch = ""
) {
  const params = new URLSearchParams(currentSearch);
  for (const key of ["page", "type", "brand", "model"]) params.delete(key);
  if (query.trim()) params.set("q", query.trim());
  else params.delete("q");
  if (category) params.set("category", category);
  else params.delete("category");
  const suffix = params.toString();
  const brand = landings.brands.find(brand => brand.slug === brandSlug);
  const path =
    brand && "canonicalPath" in brand && brand.canonicalPath
      ? brand.canonicalPath
      : `/catalog/brand/${encodeURIComponent(brandSlug)}/`;
  return `${path}${suffix ? `?${suffix}` : ""}`;
}

export function catalogCategoryParam(search: string) {
  return new URLSearchParams(search).get("category") || "";
}
import landings from "@shared/catalog-landings.json";

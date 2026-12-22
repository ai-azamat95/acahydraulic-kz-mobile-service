import { describe, expect, it } from "vitest";

import { catalogBrandFilterHref, catalogCategoryParam } from "./catalogLinks";

describe("catalogue brand category links", () => {
  it("retains the existing Dana canonical for every brand entry", () => {
    expect(catalogBrandFilterHref("dana-spicer")).toBe("/dana-spicer/");
    expect(catalogBrandFilterHref("carraro")).toBe("/catalog/brand/carraro/");
    const href = new URL(
      catalogBrandFilterHref(
        "dana-spicer",
        "198131-EXP",
        "",
        "?gclid=qa&utm_source=ads&page=4&type=motors&q=old"
      ),
      "https://acahydraulic.kz"
    );
    expect(href.pathname).toBe("/dana-spicer/");
    expect(href.searchParams.get("q")).toBe("198131-EXP");
    expect(href.searchParams.get("gclid")).toBe("qa");
    expect(href.searchParams.get("utm_source")).toBe("ads");
    expect(href.searchParams.has("page")).toBe(false);
    expect(href.searchParams.has("type")).toBe(false);
  });
  it("keeps a brand route while adding a category filter", () => {
    expect(catalogBrandFilterHref("rexroth", "", "hydraulic-motors")).toBe(
      "/catalog/brand/rexroth/?category=hydraulic-motors"
    );
    expect(
      catalogBrandFilterHref("danfoss", "83073386", "hydraulic-pumps")
    ).toBe("/catalog/brand/danfoss/?q=83073386&category=hydraulic-pumps");
  });

  it("reads the category again after SPA query-string navigation", () => {
    expect(catalogCategoryParam("?category=pump-parts")).toBe("pump-parts");
    expect(catalogCategoryParam("?q=A11VLO&category=hydraulic-pumps")).toBe(
      "hydraulic-pumps"
    );
    expect(catalogCategoryParam("?q=A11VLO")).toBe("");
  });
});

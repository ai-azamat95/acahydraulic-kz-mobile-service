import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { hydraulicPumpNameplateHref } from "../shared/hydraulic-pump-landing-entry.mjs";

const { brands, copy } = JSON.parse(fs.readFileSync(new URL("../shared/hydraulic-pump-landing-entry.json", import.meta.url), "utf8"));

test("pump entrance uses three existing, unfiltered canonical brand URLs", () => {
  assert.deepEqual(brands.map(({ href }) => href), [
    "/catalog/brand/rexroth/",
    "/catalog/brand/danfoss/",
    "/catalog/brand/kawasaki/",
  ]);
});
test("the nameplate inquiry is a draft for ACA and works with no query in every locale", () => {
  for (const locale of Object.values(copy)) {
    const url = new URL(hydraulicPumpNameplateHref(locale));
    assert.equal(url.origin + url.pathname, "https://wa.me/77714177925");
    assert.deepEqual(url.searchParams.get("text")?.split("\n"), [locale.message, locale.part + ": ", locale.city + ":"]);
  }
});
test("the nameplate draft includes the typed part or model without injecting lines", () => {
  const locale = copy.ru;
  const url = new URL(hydraulicPumpNameplateHref(locale, "R901147104\nEC300D &"));
  assert.deepEqual(url.searchParams.get("text")?.split("\n"), [locale.message, locale.part + ": R901147104 EC300D &", locale.city + ":"]);
});

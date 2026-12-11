import { afterEach, describe, expect, it, vi } from "vitest";

import { trackCatalogEvent } from "@/lib/catalogAnalytics";
import {
  PUMP_CATEGORY_CANONICAL_URL,
  pumpCategoryEntryCopy,
  pumpCategoryWhatsAppHref,
} from "@/lib/catalogPumpEntry";

const languages = ["ru", "kz", "en"] as const;

afterEach(() => vi.unstubAllGlobals());

describe("hydraulic pump mobile entry", () => {
  it.each(languages)("builds a safe %s WhatsApp handoff", (language) => {
    const href = pumpCategoryWhatsAppHref(language);
    const url = new URL(href);
    const message = url.searchParams.get("text");

    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/77714177925");
    expect(message).toBeTruthy();
    expect(message).toContain(pumpCategoryEntryCopy[language].partField);
    expect(message).toContain(pumpCategoryEntryCopy[language].cityField);
    expect(message).toContain(pumpCategoryEntryCopy[language].photoPrompt);

    const pageUrl = message?.match(/https:\/\/acahydraulic\.kz\/\S+/u)?.[0];
    expect(pageUrl).toBe(PUMP_CATEGORY_CANONICAL_URL);
    expect(new URL(pageUrl || "https://invalid.test").search).toBe("");
    expect(new URL(pageUrl || "https://invalid.test").hash).toBe("");
    expect(message).not.toMatch(/utm_|gclid|gbraid|wbraid|401-00356A DT\/DTP/i);
  });

  it("keeps all user-facing labels localized", () => {
    expect(pumpCategoryEntryCopy.ru.partAction).toBe("Знаю артикул");
    expect(pumpCategoryEntryCopy.ru.whatsAppAction).toBe("Отправить фото шильдика в WhatsApp");
    expect(pumpCategoryEntryCopy.kz.partAction).toBe("Артикулды білемін");
    expect(pumpCategoryEntryCopy.kz.whatsAppAction).toBe("Шильдик фотосын WhatsApp-қа жіберу");
    expect(pumpCategoryEntryCopy.en.partAction).toBe("I know the part number");
    expect(pumpCategoryEntryCopy.en.whatsAppAction).toBe("Send a nameplate photo on WhatsApp");
  });

  it("emits one consent-gated GA4 contact-intent event without an Ads conversion", () => {
    const gtag = vi.fn();
    const tiktokTrack = vi.fn();
    const yandexGoal = vi.fn();
    vi.stubGlobal("window", {
      __ACA_COOKIE_CONSENT__: { analytics: true, marketing: true },
      gtag,
      ttq: { track: tiktokTrack },
      __ACA_TRACK_YANDEX_GOAL__: yandexGoal,
    });

    trackCatalogEvent("catalog_whatsapp_click", {
      catalog_source: "hydraulic_pumps_mobile_entry",
      landing_id: "/catalog/category/hydraulic-pumps",
      category_id: "hydraulic-pumps",
      request_type: "nameplate_photo",
    });

    expect(gtag).toHaveBeenCalledTimes(1);
    expect(gtag.mock.calls[0]?.[0]).toBe("event");
    expect(gtag.mock.calls[0]?.[1]).toBe("catalog_whatsapp_click");
    expect(JSON.stringify(gtag.mock.calls)).not.toMatch(/conversion|send_to|AW-/i);
    expect(yandexGoal).toHaveBeenCalledTimes(1);
    expect(tiktokTrack).toHaveBeenCalledTimes(1);
  });

  it("keeps GA4 silent without analytics consent", () => {
    for (const consent of [undefined, { analytics: false, marketing: false }]) {
      const gtag = vi.fn();
      vi.stubGlobal("window", {
        __ACA_COOKIE_CONSENT__: consent,
        gtag,
        ttq: { track: vi.fn() },
        __ACA_TRACK_YANDEX_GOAL__: vi.fn(),
      });

      trackCatalogEvent("catalog_whatsapp_click", {
        catalog_source: "hydraulic_pumps_mobile_entry",
      });

      expect(gtag).not.toHaveBeenCalled();
    }
  });
});

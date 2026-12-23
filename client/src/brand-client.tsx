import { useEffect, useState } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { Router } from "wouter";
import {
  useBrowserLocation,
  type BrowserLocationHook,
} from "wouter/use-browser-location";
import BrandCatalog from "./pages/BrandCatalog";
import SiteQuickNav from "./components/SiteQuickNav";
import { CartProvider } from "./contexts/CartContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { CartDrawer } from "./components/cart/CartDrawer";
import { CookieConsent } from "./components/CookieConsent";
import { Toaster } from "./components/ui/sonner";
import { BrandDraftContext } from "./lib/brandCatalog";
import { CART_STORAGE_KEY, parseStoredCart } from "./lib/cart";

// This document owns one brand. Other paths use the normal application entry;
// query changes stay local, including filters, sorting and pagination.
const useBrandLocation: BrowserLocationHook = options => {
  const [path, navigate] = useBrowserLocation(options);
  return [
    path,
    (to, options) => {
      const url = new URL(String(to), window.location.href);
      if (
        url.pathname.replace(/\/+$/, "") !==
        window.location.pathname.replace(/\/+$/, "")
      ) {
        window.location.assign(url.href);
      } else navigate(to, options);
    },
  ];
};

function Extras() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? (
    <>
      <CartDrawer />
      <CookieConsent />
      <Toaster />
    </>
  ) : null;
}

export function mountBrandCatalog(initialDraft?: string): Promise<void> {
  const root = document.getElementById("root");
  const slug = root
    ?.querySelector("[data-brand-catalog]")
    ?.getAttribute("data-brand-catalog");
  if (!root || !slug)
    return Promise.reject(new Error("Brand document is missing"));
  return new Promise(resolve => {
    function Ready() {
      useEffect(() => {
        document.documentElement.dataset.acaBrandReady = "true";
        resolve();
      }, []);
      return null;
    }
    const app = (
      <HelmetProvider>
        <ThemeProvider defaultTheme="dark">
          <Router hook={useBrandLocation}>
            <CartProvider>
              <BrandDraftContext.Provider value={initialDraft}>
                <SiteQuickNav />
                <div>
                  <BrandCatalog slug={slug} />
                </div>
                <Extras />
                <Ready />
              </BrandDraftContext.Provider>
            </CartProvider>
          </Router>
        </ThemeProvider>
      </HelmetProvider>
    );
    let hasStoredCart = false;
    try {
      hasStoredCart =
        parseStoredCart(localStorage.getItem(CART_STORAGE_KEY)).items.length >
        0;
    } catch {}
    const params = new URLSearchParams(window.location.search);
    const filtered = ["q", "category", "type", "page", "sort"].some(key =>
      params.get(key)
    );
    // The ordinary first page matches its SSR exactly. Hydrate it instead of
    // deleting and repainting the hero after downloading the application.
    // Filtered URLs and returning carts have different initial client state.
    if (filtered || hasStoredCart) createRoot(root).render(app);
    else hydrateRoot(root, app);
  });
}

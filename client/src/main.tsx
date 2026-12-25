import { trpc } from "@/lib/trpc";
import { UNAUTHED_ERR_MSG } from '@shared/const';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink, TRPCClientError } from "@trpc/client";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import superjson from "superjson";
import App from "./App";
import { getLoginUrl } from "./const";
import { installVitePreloadRecovery } from "./lib/vitePreloadRecovery";
import "./index.css";
import "./brand-catalog.css";
import "./components/aca-landing-visual.css";
import "./home.css";
import "./main-locales.css";
import {initializeMainLocale} from './lib/mainLocale';
import {mainLocalePath} from '@shared/main-locales.mjs';
import "./i18n";

installVitePreloadRecovery();

const queryClient = new QueryClient();

const redirectToLoginIfUnauthorized = (error: unknown) => {
  if (!(error instanceof TRPCClientError)) return;
  if (typeof window === "undefined") return;

  const isUnauthorized = error.message === UNAUTHED_ERR_MSG;

  if (!isUnauthorized) return;

  window.location.href = getLoginUrl();
};

queryClient.getQueryCache().subscribe(event => {
  if (event.type === "updated" && event.action.type === "error") {
    const error = event.query.state.error;
    redirectToLoginIfUnauthorized(error);
    console.error("[API Query Error]", error);
  }
});

queryClient.getMutationCache().subscribe(event => {
  if (event.type === "updated" && event.action.type === "error") {
    const error = event.mutation.state.error;
    redirectToLoginIfUnauthorized(error);
    console.error("[API Mutation Error]", error);
  }
});

const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: "/api/trpc",
      transformer: superjson,
      fetch(input, init) {
        return globalThis.fetch(input, {
          ...(init ?? {}),
          credentials: "include",
        });
      },
    }),
  ],
});

// Warm the catalogue after the homepage has had time to paint. This keeps the
// homepage critical path small, but makes the common "Home -> Parts" journey
// feel instant on mobile. Only the catalogue code and first small index chunk
// are prefetched; the 10k+ product index is still deferred until the page opens.
if (typeof window !== "undefined" && window.location.pathname === "/") {
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;

  const avoidPrefetch = connection?.saveData || connection?.effectiveType === "2g";
  if (!avoidPrefetch) {
    window.setTimeout(() => {
      void import("./pages/Catalog");
      void fetch("/catalog-data/manifest.json", { cache: "no-cache" })
        .then((response) => (response.ok ? response.json() : null))
        .then((manifest: { importedAt?: string; dataVersion?: string } | null) => {
          if (!manifest) return;
          const catalogDataVersion = manifest.dataVersion || manifest.importedAt;
          const suffix = catalogDataVersion
            ? `?v=${encodeURIComponent(catalogDataVersion)}`
            : "";
          return fetch(`/catalog-data/search-index-001.json${suffix}`, {
            cache: "force-cache",
          });
        })
        .catch(() => undefined);
    }, 1800);
  }
}

async function mountMainApp() {
await initializeMainLocale(mainLocalePath(window.location.pathname).locale);
createRoot(document.getElementById("root")!).render(
  <trpc.Provider client={trpcClient} queryClient={queryClient}>
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <App />
      </HelmetProvider>
    </QueryClientProvider>
  </trpc.Provider>
);
}
void mountMainApp().catch(() => {
  // Keep the already translated static document if its locale chunk failed.
  const locale=mainLocalePath(window.location.pathname).locale;
  const message={ru:'Не удалось загрузить интерактивные функции. Обновите страницу.',en:'Interactive features could not load. Reload this page.',kk:'Интерактивті мүмкіндіктер жүктелмеді. Бетті жаңартыңыз.',zh:'互动功能未能加载，请刷新页面。'}[locale];
  const note=document.createElement('p');note.setAttribute('role','alert');note.textContent=message;
  document.getElementById('root')?.prepend(note);
});

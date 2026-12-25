import CommercePolicy from "@/pages/CommercePolicy";
import { Toaster } from "@/components/ui/sonner";
import { useTikTokPageView } from "@/hooks/useTikTokEvents";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Router as WouterRouter, Switch, Redirect, useLocation } from "wouter";
import legacyRedirects from "../../shared/legacy-redirects.json";
import seoArticles from "../../shared/seo-articles.json";
import ErrorBoundary from "./components/ErrorBoundary";
import { CookieConsent } from "./components/CookieConsent";
import { CartDrawer } from "./components/cart/CartDrawer";
import { CartProvider } from "./contexts/CartContext";
import ServiceShowcase from "./components/ServiceShowcase";
import SiteQuickNav from "./components/SiteQuickNav";
import {mainBasePath} from '@/lib/mainText';
import MainOriginalNotice from './components/MainOriginalNotice';
const Suppliers = lazy(() => import("@/pages/Suppliers"));
import { ThemeProvider } from "./contexts/ThemeContext";
import { lazy, Suspense } from "react";

// Critical path — loaded immediately (above the fold on first visit)
import Home from "@/pages/Home";
import NotFound from "@/pages/NotFound";

// Lazy-loaded pages — split into separate chunks to reduce initial bundle
const Legal = lazy(() => import("./pages/Legal"));
const DeliveryAndReturns = lazy(() => import("./pages/DeliveryAndReturns"));
const Services = lazy(() => import("./pages/Services"));
const About = lazy(() => import("./pages/About"));
const Reviews = lazy(() => import("./pages/Reviews"));
const Contacts = lazy(() => import("./pages/Contacts"));
const Cases = lazy(() => import("./pages/Cases"));
const Corporate = lazy(() => import("./pages/Corporate"));
const Blog = lazy(() => import("./pages/Blog"));
const SiteMap = lazy(() => import("./pages/SiteMap"));
const PumpGuide = lazy(() => import("./pages/PumpGuide"));
const Catalog = lazy(() => import("./pages/Catalog"));
const BrandCatalog = lazy(() => import("./pages/BrandCatalog"));
const ProductPage = lazy(() => import("./pages/ProductPage"));
const CompleteEngines = lazy(() => import("./pages/CompleteEngines"));
const CompleteEngineProduct = lazy(() => import("./pages/CompleteEngineProduct"));
const CumminsEngineCatalog = lazy(() => import("./pages/CumminsEngineCatalog"));
const CumminsEngineProduct = lazy(() => import("./pages/CumminsEngineProduct"));
const CatalogProduct = lazy(() => import("./pages/CatalogProduct"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const IndustrialAI = lazy(() => import("./pages/IndustrialAI"));

// Real repair case pages
const Cat330DLHotPowerLoss = lazy(() => import("./pages/cases/Cat330DLHotPowerLoss"));
const SanySY365HHotHydraulics = lazy(() => import("./pages/cases/SanySY365HHotHydraulics"));
const Hitachi330FloatingPressure = lazy(() => import("./pages/cases/Hitachi330FloatingPressure"));
const Cat432ePumpSale = lazy(() => import("./pages/cases/Cat432ePumpSale"));
const XcmgXz200PumpInstallation = lazy(() => import("./pages/cases/XcmgXz200PumpInstallation"));
const XcmgXz320eRepair = lazy(() => import("./pages/cases/XcmgXz320eRepair"));
const Hidromek102bHuscoC16E303 = lazy(() => import("./pages/cases/Hidromek102bHuscoC16E303"));
const PumpSupplyInstallation = lazy(() => import("./pages/cases/PumpSupplyInstallation"));
const VideoCase = lazy(() => import("./pages/cases/VideoCase"));
const ShantuiSD32EngineSupply = lazy(() => import("./pages/cases/ShantuiSD32EngineSupply"));

// Service sub-pages (lazy loaded)
const MobileRepair = lazy(() => import("./pages/services/MobileRepair"));
const HydraulicPumps = lazy(() => import("./pages/services/HydraulicPumps"));
const HydraulicMotors = lazy(() => import("./pages/services/HydraulicMotors"));
const GNBRepair = lazy(() => import("./pages/services/GNBRepair"));
const BulldozerRepair = lazy(() => import("./pages/services/BulldozerRepair"));
const WirtgenRepair = lazy(() => import("./pages/services/WirtgenRepair"));
const HydraulicValves = lazy(() => import("./pages/services/HydraulicValves"));
const EmergencyService = lazy(() => import("./pages/services/EmergencyService"));
const B2BMaintenance = lazy(() => import("./pages/services/B2BMaintenance"));
const IndustrialService = lazy(() => import("./pages/services/IndustrialService"));
const ExcavatorRepair = lazy(() => import("./pages/services/ExcavatorRepair"));
const LoaderRepair = lazy(() => import("./pages/services/LoaderRepair"));
const ManipulatorRepair = lazy(() => import("./pages/services/ManipulatorRepair"));
const RailwayRepair = lazy(() => import("./pages/services/RailwayRepair"));
const PressRepair = lazy(() => import("./pages/services/PressRepair"));
const DrillingRepair = lazy(() => import("./pages/services/DrillingRepair"));
const GraderRepair = lazy(() => import("./pages/services/GraderRepair"));
const PiledriverRepair = lazy(() => import("./pages/services/PiledriverRepair"));
const MiningLoaderRepair = lazy(() => import("./pages/services/MiningLoaderRepair"));
const MiningTruckRepair = lazy(() => import("./pages/services/MiningTruckRepair"));

// Regional pages (lazy loaded)
const RegionPage = lazy(() => import("./pages/RegionPage"));

// Brand pages (lazy loaded)
const BrandCat = lazy(() => import("./pages/brands/BrandCat"));
const BrandKomatsu = lazy(() => import("./pages/brands/BrandKomatsu"));
const BrandHitachi = lazy(() => import("./pages/brands/BrandHitachi"));
const BrandHyundai = lazy(() => import("./pages/brands/BrandHyundai"));
const BrandWirtgen = lazy(() => import("./pages/brands/BrandWirtgen"));
const BrandShantui = lazy(() => import("./pages/brands/BrandShantui"));
const BrandLiebherr = lazy(() => import("./pages/brands/BrandLiebherr"));
const BrandVolvo = lazy(() => import("./pages/brands/BrandVolvo"));

// Blog articles (lazy loaded)
const RemonGidronasosaCat = lazy(() => import("./pages/blog/RemonGidronasosaCat"));
const PadaetDavlenieGidravliki = lazy(() => import("./pages/blog/PadaetDavlenieGidravliki"));
const StoimostRemonGidromotora = lazy(() => import("./pages/blog/StoimostRemonGidromotora"));
const KakOpredelitNeispravnost = lazy(() => import("./pages/blog/KakOpredelitNeispravnost"));
const RemonGidravlikiFrezyWirtgen1500 = lazy(() => import("./pages/blog/RemonGidravlikiFrezyWirtgen1500"));
const KapitalnyiRemonShantuiSD32 = lazy(() => import("./pages/blog/KapitalnyiRemonShantuiSD32"));
const RemonGidravlikiLiebherrR950 = lazy(() => import("./pages/blog/RemonGidravlikiLiebherrR950"));
const VosstanovlenieGidromotoraVolvoEC380 = lazy(() => import("./pages/blog/VosstanovlenieGidromotoraVolvoEC380"));

function PageLoader() {
  return (
    <div className="min-h-screen bg-[#111111] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-[#FFC000] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function AppRoutes() {
  useTikTokPageView();
  const [location] = useLocation();
  const isServiceDetail = /^\/services\/[^/]+\/?$/.test(mainBasePath(location));
  return (
    <div className={isServiceDetail ? "service-detail-page" : "contents"}>
    <Suspense fallback={<PageLoader />}>
      <Switch>
        {['en','kk','zh'].flatMap(locale=>[
          <Route key={`${locale}-home`} path={`/${locale}`} component={Home} />,
          <Route key={`${locale}-services`} path={`/${locale}/services`} component={Services} />,
          <Route key={`${locale}-catalog`} path={`/${locale}/catalog`} component={Catalog} />,
          <Route key={`${locale}-cases`} path={`/${locale}/cases`} component={Cases} />,
          <Route key={`${locale}-about`} path={`/${locale}/about`} component={About} />,
          <Route key={`${locale}-contacts`} path={`/${locale}/contacts`} component={Contacts} />,
          <Route key={`${locale}-mobile`} path={`/${locale}/services/mobile-repair`} component={MobileRepair} />,
        ])}
        {Object.entries(legacyRedirects).map(([from, to]) => <Route key={from} path={from}><Redirect to={to} /></Route>)}
        <Route path={"/"} component={Home} />
        {["/suppliers", "/en/suppliers", "/zh/suppliers", "/kk/suppliers"].map(path => <Route key={path} path={path} component={Suppliers} />)}
        <Route path="/privacy" component={Legal} />
        <Route path="/terms" component={Legal} />
        <Route path="/payment" component={CommercePolicy} />
        <Route path="/offer" component={CommercePolicy} />
        <Route path="/delivery-and-returns" component={DeliveryAndReturns} />
        <Route path="/industrial-ai" component={IndustrialAI} />
        <Route path="/parts" component={Catalog} />
        <Route path="/parts/engines-complete/shantui-sd32-cummins-nta855-c360s10" component={CompleteEngineProduct} />
        <Route path="/parts/engines-complete/cummins/:slug" component={CumminsEngineProduct} />
        <Route path="/parts/engines-complete/cummins" component={CumminsEngineCatalog} />
        <Route path="/parts/engines-complete" component={CompleteEngines} />
        <Route path="/parts/:slug" component={ProductPage} />
        <Route path={"/services/mobile-repair"} component={MobileRepair} />
        <Route path={"/services/hydraulic-pumps"} component={HydraulicPumps} />
        <Route path={"/services/hydraulic-motors"} component={HydraulicMotors} />
        <Route path={"/services/gnb-repair"} component={GNBRepair} />
        <Route path={"/services/bulldozer-repair"} component={BulldozerRepair} />
        <Route path={"/services/wirtgen-repair"} component={WirtgenRepair} />
        <Route path={"/services/hydraulic-valves"} component={HydraulicValves} />
        <Route path={"/services/emergency-service"} component={EmergencyService} />
        <Route path={"/services/b2b-maintenance"} component={B2BMaintenance} />
        <Route path={"/services/industrial-service"} component={IndustrialService} />
        <Route path={"/services/excavator-repair"} component={ExcavatorRepair} />
        <Route path={"/services/loader-repair"} component={LoaderRepair} />
        <Route path={"/services/manipulator-repair"} component={ManipulatorRepair} />
        <Route path={"/services/railway-repair"} component={RailwayRepair} />
        <Route path={"/services/press-repair"} component={PressRepair} />
        <Route path={"/services/drilling-repair"} component={DrillingRepair} />
        <Route path={"/services/grader-repair"} component={GraderRepair} />
        <Route path={"/services/piledriver-repair"} component={PiledriverRepair} />
        <Route path={"/services/mining-loader-repair"} component={MiningLoaderRepair} />
        <Route path={"/services/mining-truck-repair"} component={MiningTruckRepair} />
        <Route path="/regions/:slug" component={RegionPage} />
        <Route path="/brands/cat" component={BrandCat} />
        <Route path="/brands/komatsu" component={BrandKomatsu} />
        <Route path="/brands/hitachi" component={BrandHitachi} />
        <Route path="/brands/hyundai" component={BrandHyundai} />
        <Route path="/brands/wirtgen" component={BrandWirtgen} />
        <Route path="/brands/shantui" component={BrandShantui} />
        <Route path="/brands/liebherr" component={BrandLiebherr} />
        <Route path="/brands/volvo" component={BrandVolvo} />
        <Route path="/corporate" component={Corporate} />
        <Route path="/projects" component={Cases} />
        <Route path="/cases" component={Cases} />
        <Route path="/cases/cat-325c-glokhnet-pod-nagruzkoy" component={VideoCase} />
        <Route path="/cases/sany-sy365h-zamena-gidronasosa-video" component={VideoCase} />
        <Route path="/cases/cat-432e-postavka-gidronasosa-267-2755" component={Cat432ePumpSale} />
        <Route path="/cases/xcmg-xz200-ustanovka-gidronasosa-803001730" component={XcmgXz200PumpInstallation} />
        <Route path="/cases/xcmg-xz320e-remont-gnb" component={XcmgXz320eRepair} />
        <Route path="/cases/hidromek-102b-zamena-gidroraspredelitelya-husco-c16e303" component={Hidromek102bHuscoC16E303} />
        <Route path="/cases/postavka-zamena-gidronasosa" component={PumpSupplyInstallation} />
        <Route path="/cases/shantui-sd32-postavka-dvigatelya-cummins-nta855" component={ShantuiSD32EngineSupply} />
        <Route path="/cases/cat-330dl-teryaet-moshchnost-na-goryachuyu" component={Cat330DLHotPowerLoss} />
        <Route path="/cases/sany-sy365h-gidravlika-na-goryachuyu" component={SanySY365HHotHydraulics} />
        <Route path="/cases/hitachi-330-5g-plavaet-davlenie-strela-ryvkami" component={Hitachi330FloatingPressure} />
        <Route path="/blog" component={Blog} />
        <Route path="/sitemap" component={SiteMap} />
        {seoArticles.map(article => <Route key={article.slug} path={`/blog/${article.slug}`} component={PumpGuide} />)}
        <Route path="/catalog" component={Catalog} />
        <Route path="/catalog/category/:categoryId" component={Catalog} />
        <Route path="/catalog/brand/:brandSlug">{() => <BrandCatalog />}</Route>
        <Route path="/dana-spicer">{() => <BrandCatalog slug="dana-spicer" />}</Route>
        <Route path="/parker">{() => <BrandCatalog slug="parker" />}</Route>
        <Route path="/catalog/model/:modelSlug" component={Catalog} />
        <Route path="/catalog/:handle" component={CatalogProduct} />
        <Route path="/cart" component={Cart} />
        <Route path="/checkout" component={Checkout} />
        <Route path="/blog/remont-gidronasosa-cat" component={RemonGidronasosaCat} />
        <Route path="/blog/padaet-davlenie-gidravliki-ekskavatora" component={PadaetDavlenieGidravliki} />
        <Route path="/blog/stoimost-remonta-gidromotora-komatsu" component={StoimostRemonGidromotora} />
        <Route path="/blog/kak-opredelit-neispravnost-gidravliki" component={KakOpredelitNeispravnost} />
        <Route path="/blog/remont-gidravliki-frezy-wirtgen-1500" component={RemonGidravlikiFrezyWirtgen1500} />
        <Route path="/blog/kapitalnyy-remont-shantui-sd32" component={KapitalnyiRemonShantuiSD32} />
        <Route path="/blog/remont-gidravliki-liebherr-r950" component={RemonGidravlikiLiebherrR950} />
        <Route path="/blog/vosstanovlenie-gidromotora-volvo-ec380" component={VosstanovlenieGidromotoraVolvoEC380} />
        <Route path={"/services"} component={Services} />
        <Route path={"/about"} component={About} />
        <Route path={"/reviews"} component={Reviews} />
        <Route path={"/contacts"} component={Contacts} />
        <Route path={"/404"} component={NotFound} />
        <Route component={NotFound} />
      </Switch>
      {mainBasePath(location) !== '/suppliers' && <ServiceShowcase />}
      <MainOriginalNotice />
    </Suspense>
    </div>
  );
}

function SiteContent() {
  const [location] = useLocation();
  const basePath=mainBasePath(location);
  const onHome = basePath === "/";
  const onCatalog = basePath === "/catalog" || basePath.startsWith("/catalog/") || (["/dana-spicer", "/parker"].includes(basePath));

  return <>
    {!onHome && <SiteQuickNav />}
    <div className={onHome || onCatalog ? undefined : "site-quick-nav-offset pt-12"}>
      <AppRoutes />
    </div>
  </>;
}

function App() {
  const routerBase = typeof window !== "undefined" && window.location.hostname.endsWith("github.io")
    ? "/acahydraulic-kz-mobile-service"
    : "";

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <WouterRouter base={routerBase}>
            <CartProvider>
              <SiteContent />
              <CartDrawer />
              <CookieConsent />
            </CartProvider>
          </WouterRouter>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

import {tr,localizedHref} from '@/lib/mainText';
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play, SkipForward, X } from "lucide-react";
import { Link } from "@/components/MainLink";
import type { CatalogLanguage } from "@/content/partsCatalog";
import { publicAsset } from "@/lib/assets";
import { COOKIE_CONSENT_EVENT, getStoredCookieConsent } from "@/lib/cookieConsent";
import "./catalog-featured-video.css";

const videos = [
  { id: "engines", href: "/parts/engines-complete/", ru: "Двигатели", kz: "Қозғалтқыштар", en: "Engines", subject: "Cummins NTA855" },
  { id: "pumps", href: "/catalog/category/hydraulic-pumps/", ru: "Насосы", kz: "Сорғылар", en: "Pumps", subject: "XCMG XZ200" },
  { id: "valves", href: "/catalog/category/control-valves/", ru: "Клапаны", kz: "Клапандар", en: "Valves", subject: null },
  { id: "rexroth", href: "/catalog/brand/rexroth/", ru: "Rexroth", kz: "Rexroth", en: "Rexroth", subject: "PGH4-032" },
] as const;

const copy = {
  ru: { label: "Детали в кадре", open: "Открыть раздел", pause: "Приостановить видео", play: "Включить видео", next: "Следующий ролик", close: "Закрыть видео", supplier: "Видео поставщика" },
  kz: { label: "Бөлшектер бейнеде", open: "Бөлімді ашу", pause: "Бейнені тоқтату", play: "Бейнені қосу", next: "Келесі бейне", close: "Бейнені жабу", supplier: "Жеткізушінің бейнесі" },
  en: { label: "Parts on video", open: "Open section", pause: "Pause video", play: "Play video", next: "Next clip", close: "Close video", supplier: "Supplier footage" },
} as const;

export default function CatalogFeaturedVideo({ language }: { language: CatalogLanguage }) {
  const frameRef = useRef<HTMLElement>(null);
  const playerRef = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const [loadedIndex, setLoadedIndex] = useState<number | null>(null);
  const [consentReady, setConsentReady] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [intent, setIntent] = useState<"auto" | "play" | "pause">("auto");
  const [blocked, setBlocked] = useState(false);
  const [dockDismissed, setDockDismissed] = useState(false);

  const clip = videos[index];
  const labels = copy[language];
  const subject = clip.subject ?? labels.supplier;
  const mediaRoot = `catalog-media/featured-clips/${clip.id}`;
  const poster = publicAsset(`${mediaRoot}.webp`);
  const wantsPlay = !blocked && (intent === "play" || (intent === "auto" && !reducedMotion));
  const canPlay = wantsPlay && inView && consentReady && pageVisible;
  const showVideo = loadedIndex === index && consentReady && !blocked;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReducedMotion(reduce.matches);
    const syncConsent = () => setConsentReady(Boolean(getStoredCookieConsent()));
    const syncVisibility = () => setPageVisible(!document.hidden);
    syncPreference();
    syncConsent();
    syncVisibility();
    reduce.addEventListener("change", syncPreference);
    window.addEventListener(COOKIE_CONSENT_EVENT, syncConsent);
    document.addEventListener("visibilitychange", syncVisibility);
    const frame = frameRef.current;
    const observer = typeof IntersectionObserver !== "undefined" && frame
      ? new IntersectionObserver(([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= 0.35), { threshold: 0.35 })
      : null;
    if (observer && frame) observer.observe(frame);
    else setInView(true);
    return () => {
      reduce.removeEventListener("change", syncPreference);
      window.removeEventListener(COOKIE_CONSENT_EVENT, syncConsent);
      document.removeEventListener("visibilitychange", syncVisibility);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (canPlay) setLoadedIndex(index);
  }, [canPlay, index]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    if (!canPlay) {
      player.pause();
      return;
    }
    let active = true;
    player.muted = true;
    player.play().catch((error: DOMException) => {
      if (active && error.name !== "AbortError") setBlocked(true);
    });
    return () => { active = false; };
  }, [canPlay, showVideo, index]);

  const next = () => {
    setLoadedIndex(null);
    setBlocked(false);
    setIndex(current => (current + 1) % videos.length);
  };
  const toggle = () => {
    if (wantsPlay) {
      playerRef.current?.pause();
      setIntent("pause");
    } else {
      setBlocked(false);
      setIntent("play");
    }
  };

  const closeDock = () => {
    playerRef.current?.pause();
    setDockDismissed(true);
    document.querySelector<HTMLInputElement>("#catalog-search input")?.focus({ preventScroll: true });
  };

  return (
    <section ref={frameRef} className="aca-catalog-featured-video" aria-label={tr(labels.label)} data-clip={clip.id} data-dock-dismissed={dockDismissed}>
      <Link href={localizedHref(clip.href)} className="aca-catalog-featured-link" aria-label={`${tr(labels.open)}: ${tr(clip[language])} · ${tr(subject)}`} onFocus={() => setIntent("pause")}>
        {showVideo ? (
          <video
            key={clip.id}
            ref={playerRef}
            src={publicAsset(`${mediaRoot}.mp4`)}
            poster={poster}
            muted
            playsInline
            disablePictureInPicture
            preload="none"
            aria-hidden="true"
            onError={() => setBlocked(true)}
            onEnded={() => { if (canPlay) next(); }}
          />
        ) : (
          <img src={poster} width={320} height={568} loading="lazy" decoding="async" alt="" />
        )}
        <span className="aca-catalog-featured-caption" aria-hidden="true">
          <span className="aca-catalog-featured-subject">{tr(subject)}</span>
          <span className="aca-catalog-featured-name">{tr(clip[language])}<ArrowUpRight /></span>
        </span>
      </Link>
      <div className="aca-catalog-featured-controls">
        <button type="button" aria-label={tr(wantsPlay ? labels.pause : labels.play)} onClick={toggle}>
          {wantsPlay ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
        <button type="button" aria-label={tr(labels.next)} onClick={next}>
          <SkipForward aria-hidden="true" />
        </button>
        <button type="button" className="aca-catalog-featured-close" aria-label={tr(labels.close)} onClick={closeDock}>
          <X aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

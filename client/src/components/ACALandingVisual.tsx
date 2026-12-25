import {tr,localizedHref} from '@/lib/mainText';
import { useEffect, useRef, type ReactNode } from "react";
import visuals from "@shared/aca-landing-visuals.json";
import { publicAsset } from "@/lib/assets";

type Variant = keyof typeof visuals;
type Language = "ru" | "kz" | "en";
const labels = {
  ru: { work: "Кейс ACA", photo: "На фото", caseLink: "Открыть кейс" },
  kz: { work: "ACA жұмысы", photo: "Суретте", caseLink: "Жұмысты ашу" },
  en: { work: "ACA case", photo: "Photo", caseLink: "Open case" },
};

export default function ACALandingVisual({ variant, language = "ru", children }: {
  variant: Variant;
  language?: Language;
  children: ReactNode;
}) {
  const data = visuals[variant];
  const wording = labels[language];
  const link = useRef<HTMLAnchorElement>(null);
  const player = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = player.current;
    const tile = link.current;
    if (!video || !tile || !("IntersectionObserver" in window)) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const network = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let visible = false;
    let timer: number | undefined;
    const stop = () => { window.clearTimeout(timer); video.pause(); };
    const sync = () => {
      stop();
      if (!visible || document.hidden || reducedMotion.matches || network?.saveData) return;
      timer = window.setTimeout(() => {
        if (!visible || document.hidden || reducedMotion.matches || network?.saveData) return;
        if (!video.hasAttribute("src")) video.src = publicAsset(data.video);
        video.muted = true;
        void video.play().catch(() => {});
      }, 400);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.55;
      sync();
    }, { threshold: [0, 0.55] });
    observer.observe(tile);
    document.addEventListener("visibilitychange", sync);
    reducedMotion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reducedMotion.removeEventListener("change", sync);
      stop();
    };
  }, [data.video]);

  return (
    <div className={`aca-landing-visual aca-landing-visual--${variant}`} data-aca-landing-visual={variant}>
      <img className="aca-landing-visual__photo" src={publicAsset(data.photo)} alt="" fetchPriority="high" decoding="async" />
      <div className="aca-landing-visual__copy">{tr(children)}</div>
      <small className="aca-landing-visual__credit">{tr(wording.photo)}: {tr(language === "ru" ? data.credit : variant === "repair" ? "Hitachi 330 5G" : "SANY SY365H")}</small>
      <a ref={link} href={localizedHref(data.caseHref)} className="aca-landing-visual__case" aria-label={`${tr(wording.caseLink)}: ${tr(data.caseTitle)}`}>
        <span className="aca-landing-visual__media">
          <video ref={player} muted playsInline loop preload="none" poster={publicAsset(data.poster)} aria-hidden="true" />
          <span className="aca-landing-visual__play" aria-hidden="true">▶</span>
        </span>
        <span className="aca-landing-visual__caption"><small>{tr(wording.work)}</small><strong>{tr(data.caseTitle)}</strong>{language === "ru" && <span>{tr(data.caseDetail)}</span>}</span>
      </a>
    </div>
  );
}

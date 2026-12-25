import {tr,localizedHref} from '@/lib/mainText';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Pause, Play, X } from 'lucide-react';
import { Link } from "@/components/MainLink";
import { publicAsset } from '@/lib/assets';
import { COOKIE_CONSENT_EVENT, getStoredCookieConsent } from '@/lib/cookieConsent';
import './home-case-carousel.css';

const clips = [
  { id: 'cat', title: 'CAT 325C', detail: 'Проверка после ремонта', href: '/cases/cat-325c-glokhnet-pod-nagruzkoy/' },
  { id: 'sany', title: 'SANY SY365H', detail: 'Насос K5V160DT', href: '/cases/sany-sy365h-zamena-gidronasosa-video/' },
  { id: 'xcmg', title: 'XCMG XZ320E', detail: 'Ремонт ГНБ', href: '/cases/xcmg-xz320e-remont-gnb/' },
] as const;

const dismissedKey = 'aca.home.case-carousel.dismissed';
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';
const portraitQuery = '(max-width: 767px)';

function wasDismissed() {
  try {
    return sessionStorage.getItem(dismissedKey) === '1';
  } catch {
    return false;
  }
}

export default function HomeCaseCarousel() {
  const [dismissed, setDismissed] = useState(wasDismissed);
  return dismissed ? null : <CasePlayer onDismiss={() => {
    try {
      sessionStorage.setItem(dismissedKey, '1');
    } catch {
      // Closing still works on this page when storage is unavailable.
    }
    setDismissed(true);
  }} />;
}

function CasePlayer({ onDismiss }: { onDismiss: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const [intent, setIntent] = useState<'auto' | 'play' | 'pause'>('auto');
  const [blocked, setBlocked] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => typeof document !== 'undefined' && !document.hidden);
  const [reduceMotion, setReduceMotion] = useState(() => typeof window !== 'undefined' && window.matchMedia(reducedMotionQuery).matches);
  const [portrait, setPortrait] = useState(() => typeof window !== 'undefined' && window.matchMedia(portraitQuery).matches);
  const [initialBanner, setInitialBanner] = useState(() => !getStoredCookieConsent());
  const [dialogOpen, setDialogOpen] = useState(false);

  const clip = clips[index];
  const mediaPath = `media/home-case-carousel/${portrait ? 'mobile/' : ''}${clip.id}`;
  const wantsPlayback = !blocked && (intent === 'play' || (intent === 'auto' && !reduceMotion));
  const canPlay = pageVisible && (!dialogOpen || initialBanner);

  useEffect(() => {
    const preference = window.matchMedia(reducedMotionQuery);
    const portraitLayout = window.matchMedia(portraitQuery);
    const onPortraitChange = (event: MediaQueryListEvent) => {
      setPortrait(event.matches);
      setBlocked(false);
    };
    const onMotionChange = (event: MediaQueryListEvent) => {
      setReduceMotion(event.matches);
      if (event.matches) setIntent('auto');
    };
    const onVisibilityChange = () => {
      if (document.hidden) videoRef.current?.pause();
      setPageVisible(!document.hidden);
    };
    preference.addEventListener('change', onMotionChange);
    portraitLayout.addEventListener('change', onPortraitChange);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      preference.removeEventListener('change', onMotionChange);
      portraitLayout.removeEventListener('change', onPortraitChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    const syncDialog = () => setDialogOpen(Boolean(document.querySelector('[role="dialog"], [role="alertdialog"]')));
    const observer = new MutationObserver(syncDialog);
    syncDialog();
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['role'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!initialBanner) return;
    const revealFirstCase = () => {
      const video = videoRef.current;
      if (video?.readyState) video.currentTime = 0;
      setBlocked(false);
      setInitialBanner(false);
    };
    window.addEventListener(COOKIE_CONSENT_EVENT, revealFirstCase, { once: true });
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, revealFirstCase);
  }, [initialBanner]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!wantsPlayback || !canPlay) {
      video.pause();
      return;
    }
    if (!video.paused) return;

    let active = true;
    video.muted = true;
    video.play().catch(() => {
      if (active && !document.hidden) setBlocked(true);
    });
    return () => { active = false; };
  }, [mediaPath, initialBanner, canPlay, wantsPlayback]);

  const pause = () => {
    videoRef.current?.pause();
    setIntent('pause');
  };

  const togglePlayback = () => {
    if (wantsPlayback) {
      pause();
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    if (video.error) video.load();
    setBlocked(false);
    setIntent('play');
    // Call inside the user gesture for browsers that restrict autoplay.
    video.play().catch(error => {
      if (error.name !== 'AbortError') setBlocked(true);
    });
  };

  return (
    <aside className="home-case-carousel" aria-label={tr("Наши работы")}>
      <div className="home-case-carousel-media">
        <div className="home-case-carousel-controls">
          <button className="home-case-carousel-close" type="button" aria-label={tr("Закрыть")} onClick={onDismiss}>
            <X aria-hidden="true" />
          </button>
          <button
            className="home-case-carousel-playback"
            type="button"
            aria-label={tr(wantsPlayback ? 'Пауза' : 'Воспроизвести')}
            onClick={togglePlayback}
          >
            {wantsPlayback ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          </button>
        </div>
        <video
          key={mediaPath}
          ref={videoRef}
          src={publicAsset(`${mediaPath}.mp4`)}
          poster={publicAsset(`${mediaPath}.webp`)}
          preload="none"
          muted
          playsInline
          disablePictureInPicture
          aria-hidden="true"
          onError={() => setBlocked(true)}
          onEnded={() => {
            if (!initialBanner) setIndex(current => (current + 1) % clips.length);
          }}
        />
        <Link
          className="home-case-carousel-video-link"
          href={localizedHref(clip.href)}
          aria-label={tr("Смотреть кейс: {{0}}",{0:(clip.title)})}
          onFocus={pause}
        />
      </div>
      <div className="home-case-carousel-caption">
        <p><strong>{tr(clip.title)}</strong><span>{tr(clip.detail)}</span></p>
        <Link href={localizedHref(clip.href)} aria-label={tr("Смотреть кейс")} onFocus={pause} onPointerEnter={pause}>
          <span className="home-case-carousel-link-full">{tr("Смотреть кейс")}</span>
          <span className="home-case-carousel-link-short" aria-hidden="true">{tr("Кейс")}</span>
          <ArrowUpRight aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}

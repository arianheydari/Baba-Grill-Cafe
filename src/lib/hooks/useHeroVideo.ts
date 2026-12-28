'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export const HERO_VIDEO_SRC_DESKTOP = '/hero.mp4';
export const HERO_VIDEO_SRC_MOBILE = '/hero-mobile.mp4';
export const HERO_POSTER_SRC = '/hero-poster.webp';
export const HERO_MOBILE_POSTER_SRC = '/hero-mobile-poster.webp';

/** Matches Tailwind `md` — video swap at 768px and above uses desktop asset. */
export const HERO_MOBILE_MAX_WIDTH = 767;

const mobileQuery = `(max-width: ${HERO_MOBILE_MAX_WIDTH}px)`;

function subscribeToViewport(onChange: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function connection() {
  return (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } })
    .connection;
}

function subscribeToConnection(onChange: () => void) {
  const network = connection();
  network?.addEventListener('change', onChange);
  return () => network?.removeEventListener('change', onChange);
}

/**
 * Keeps the hero background video on its own compositor layer and recovers
 * from stalls / tab switches so playback stays smooth on desktop and mobile.
 * Skips video only for reduced-motion and save-data connections.
 */
export function useHeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [readySrc, setReadySrc] = useState<string | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const saveData = useSyncExternalStore(
    subscribeToConnection,
    () => connection()?.saveData === true,
    () => false,
  );
  const mobile = useSyncExternalStore(
    subscribeToViewport,
    () => window.matchMedia(mobileQuery).matches,
    () => false,
  );
  const useVideo = !reducedMotion && !saveData;
  const videoSrc = mobile ? HERO_VIDEO_SRC_MOBILE : HERO_VIDEO_SRC_DESKTOP;
  const posterSrc = mobile ? HERO_MOBILE_POSTER_SRC : HERO_POSTER_SRC;
  const isReady = !useVideo || readySrc === videoSrc;

  useEffect(() => {
    const video = videoRef.current;
    if (!useVideo || !video) return;

    video.load();

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const play = () => {
      if (motionMq.matches) {
        video.pause();
        return;
      }
      if (video.ended || video.currentTime >= (video.duration || 0) - 0.05) {
        video.currentTime = 0;
      }
      void video.play().catch(() => {});
    };

    const markReady = () => setReadySrc(videoSrc);

    const onCanPlay = () => {
      markReady();
      play();
    };

    const fallbackReady = window.setTimeout(markReady, 900);

    const onWaiting = () => play();
    const onEnded = () => play();
    const onStalled = () => play();

    const onVisibility = () => {
      if (!document.hidden) play();
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) play();
    };

    video.addEventListener('canplaythrough', onCanPlay);
    video.addEventListener('loadeddata', play);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('ended', onEnded);
    video.addEventListener('stalled', onStalled);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pageshow', onPageShow);
    motionMq.addEventListener('change', play);

    if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
      markReady();
      play();
    }

    return () => {
      window.clearTimeout(fallbackReady);
      video.removeEventListener('canplaythrough', onCanPlay);
      video.removeEventListener('loadeddata', play);
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('stalled', onStalled);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pageshow', onPageShow);
      motionMq.removeEventListener('change', play);
    };
  }, [useVideo, videoSrc]);

  return { videoRef, isReady, useVideo, videoSrc, posterSrc, reducedMotion };
}

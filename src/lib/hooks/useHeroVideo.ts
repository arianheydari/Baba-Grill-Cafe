'use client';

import { useEffect, useRef, useState } from 'react';

export const HERO_VIDEO_SRC = '/hero.mp4';
export const HERO_POSTER_SRC = '/hero-poster.webp';

function shouldUseVideo() {
  if (typeof window === 'undefined') return true;
  const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const saveData =
    'connection' in navigator &&
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData === true;
  return !motionMq.matches && !saveData;
}

/**
 * Keeps the hero background video on its own compositor layer and recovers
 * from stalls / tab switches so playback stays smooth on desktop and mobile.
 * Skips video only for reduced-motion and save-data connections.
 */
export function useHeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [useVideo, setUseVideo] = useState(true);

  useEffect(() => {
    setUseVideo(shouldUseVideo());
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onPrefChange = () => setUseVideo(shouldUseVideo());
    motionMq.addEventListener('change', onPrefChange);
    return () => motionMq.removeEventListener('change', onPrefChange);
  }, []);

  useEffect(() => {
    if (!useVideo) {
      setIsReady(true);
      return;
    }

    const video = videoRef.current;
    if (!video) return;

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

    const markReady = () => setIsReady(true);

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
  }, [useVideo]);

  return { videoRef, isReady, useVideo };
}

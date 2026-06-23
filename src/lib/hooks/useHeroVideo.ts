'use client';

import { useEffect, useRef, useState } from 'react';

export const HERO_VIDEO_SRC = '/hero.mp4';

/**
 * Keeps the hero background video on its own compositor layer and recovers
 * from stalls / tab switches so playback stays smooth.
 */
export function useHeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const play = () => {
      if (motionMq.matches) {
        video.pause();
        return;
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

    const onVisibility = () => {
      if (!document.hidden) play();
    };

    video.addEventListener('canplaythrough', onCanPlay);
    video.addEventListener('waiting', onWaiting);
    document.addEventListener('visibilitychange', onVisibility);
    motionMq.addEventListener('change', play);

    if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
      markReady();
      play();
    }

    return () => {
      window.clearTimeout(fallbackReady);
      video.removeEventListener('canplaythrough', onCanPlay);
      video.removeEventListener('waiting', onWaiting);
      document.removeEventListener('visibilitychange', onVisibility);
      motionMq.removeEventListener('change', play);
    };
  }, []);

  return { videoRef, isReady };
}

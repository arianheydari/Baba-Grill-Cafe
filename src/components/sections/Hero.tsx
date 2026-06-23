'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useHeroVideo, HERO_VIDEO_SRC } from '@/lib/hooks/useHeroVideo';

/** Soft ease-out — reads smoother than the previous snap on phrase reveals */
const smoothEase = [0.16, 1, 0.3, 1] as const;

const TAGLINE_PHRASES = [
  ['Authentic'],
  ['Persian', 'flavours'],
  ['crafted', 'with', 'love'],
  ['in', 'the', 'heart', 'of', 'Manchester'],
] as const;

const TAGLINE = TAGLINE_PHRASES.flat().join(' ');
const PHRASE_DURATION = 0.82;
const TAGLINE_DELAY = 0.2;
const taglineEnd = TAGLINE_DELAY + TAGLINE_PHRASES.length * PHRASE_DURATION;
const babaDelay = taglineEnd + 0.35;

const revealTransition = {
  duration: PHRASE_DURATION,
  ease: smoothEase,
};

const babaTransition = {
  duration: 0.9,
  ease: smoothEase,
};

function PhraseTagline({
  className = '',
  active,
}: {
  className?: string;
  active: boolean;
}) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (reducedMotion) {
    return (
      <span className={className} aria-label={TAGLINE}>
        {TAGLINE}
      </span>
    );
  }

  return (
    <span
      className={`${className} flex flex-col items-center gap-2 md:inline md:gap-0`}
      aria-label={TAGLINE}
    >
      {TAGLINE_PHRASES.map((phrase, phraseIndex) => {
        const phraseDelay = TAGLINE_DELAY + phraseIndex * PHRASE_DURATION;

        return (
          <span key={phrase.join('-')} className="block md:inline-block">
            <span className="inline-block overflow-hidden align-bottom">
              <motion.span
                className="inline-block will-change-[transform,opacity]"
                initial={false}
                animate={
                  active
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 28 }
                }
                transition={{ ...revealTransition, delay: phraseDelay }}
              >
                {phrase.join('\u00A0')}
              </motion.span>
            </span>
            {phraseIndex < TAGLINE_PHRASES.length - 1 ? (
              <span className="hidden md:inline">{'\u00A0'}</span>
            ) : null}
          </span>
        );
      })}
    </span>
  );
}

export default function Hero() {
  const { videoRef, isReady } = useHeroVideo();

  return (
    <section className="relative flex h-screen h-[100dvh] flex-col items-center justify-center overflow-hidden px-4 text-center sm:px-6">
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden
        tabIndex={-1}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center [backface-visibility:hidden] [transform:translateZ(0)]"
      >
        <source src={HERO_VIDEO_SRC} type="video/mp4" />
      </video>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-baba-black/80 via-baba-black/45 to-baba-black/90" />

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-baba-black/80 to-transparent md:h-32"
        aria-hidden
      />

      <div className="relative z-10 flex w-full max-w-[min(100%,22rem)] flex-col items-center sm:max-w-md md:max-w-5xl">
        <motion.h1
          className="overflow-hidden pb-1 font-cormorant text-7xl font-light italic tracking-wide text-baba-cream sm:text-8xl md:pb-2 md:text-[10rem]"
          initial={false}
          animate={
            isReady ? { maxHeight: 280, opacity: 1 } : { maxHeight: 0, opacity: 0 }
          }
          transition={{ ...babaTransition, delay: babaDelay }}
        >
          <motion.span
            className="block will-change-[transform,opacity]"
            initial={false}
            animate={
              isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 36 }
            }
            transition={{ ...babaTransition, delay: babaDelay }}
          >
            Baba
          </motion.span>
        </motion.h1>

        <p className="mt-4 w-full px-1 font-cormorant text-[1.35rem] font-light leading-snug tracking-tight text-baba-cream sm:mt-5 sm:text-2xl sm:leading-tight md:mt-6 md:text-[clamp(1.5rem,2.8vw,3.25rem)] md:whitespace-nowrap">
          <PhraseTagline active={isReady} />
        </p>
      </div>

      <div className="hero-scroll-hint absolute bottom-8 z-10">
        <ChevronDown className="text-baba-gold/60" size={28} />
      </div>
    </section>
  );
}

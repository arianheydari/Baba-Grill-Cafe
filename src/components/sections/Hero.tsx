'use client';

import Image from 'next/image';
import { motion, type Variants } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import Button from '@/components/ui/Button';
import ClosureNotice from '@/components/ui/ClosureNotice';
import { useBooking } from '@/lib/hooks/useBooking';
import { useHeroVideo } from '@/lib/hooks/useHeroVideo';
import { useRestaurantStatus } from '@/lib/hooks/useRestaurantStatus';
import NewYearsEve from './NewYearsEve';

/** Luxurious deceleration — matches our-story reveal curve */
const silkEase = [0.22, 1, 0.36, 1] as const;

const TAGLINE_PHRASES = [
  ['Authentic'],
  ['Persian', 'flavours'],
  ['crafted', 'with', 'love'],
  ['in', 'the', 'heart', 'of', 'Manchester'],
] as const;

const TAGLINE = TAGLINE_PHRASES.flat().join(' ');

const PHRASE_DURATION = 1.05;
const PHRASE_STAGGER = 0.48;
const TAGLINE_DELAY = 0.15;
const taglineEnd =
  TAGLINE_DELAY +
  (TAGLINE_PHRASES.length - 1) * PHRASE_STAGGER +
  PHRASE_DURATION;
const BABA_DELAY = taglineEnd + 0.22;
const CTA_DELAY = BABA_DELAY + 0.55;

const taglineContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: TAGLINE_DELAY,
      staggerChildren: PHRASE_STAGGER,
    },
  },
};

const taglineItem: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: PHRASE_DURATION,
      ease: silkEase,
    },
  },
};

const babaReveal = {
  duration: 1.15,
  delay: BABA_DELAY,
  ease: silkEase,
};

function PhraseTagline({
  className = '',
  active,
  reducedMotion,
}: {
  className?: string;
  active: boolean;
  reducedMotion: boolean;
}) {
  if (reducedMotion) {
    return (
      <span className={className} aria-label={TAGLINE}>
        {TAGLINE}
      </span>
    );
  }

  return (
    <motion.span
      className={`${className} flex flex-col items-center gap-3`}
      aria-label={TAGLINE}
      variants={taglineContainer}
      initial="hidden"
      animate={active ? 'visible' : 'hidden'}
    >
      {TAGLINE_PHRASES.map((phrase) => (
        <span key={phrase.join('-')} className="block text-center">
          <span className="inline-block overflow-hidden">
            <motion.span
              className="inline-block [backface-visibility:hidden] [transform:translateZ(0)]"
              variants={taglineItem}
            >
              {phrase.join('\u00A0')}
            </motion.span>
          </span>
        </span>
      ))}
    </motion.span>
  );
}

export default function Hero() {
  const { videoRef, isReady, useVideo, videoSrc, posterSrc } = useHeroVideo();
  const festive = useRestaurantStatus()?.showNewYearsEve;

  return (
    <section className={`relative flex h-screen h-[100dvh] flex-col items-center justify-center overflow-hidden px-4 text-center sm:px-6 ${festive ? 'min-h-[560px]' : ''}`}>
      {useVideo ? (
        <video
          ref={videoRef}
          key={videoSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={posterSrc}
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden
          tabIndex={-1}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center [backface-visibility:hidden] [transform:translateZ(0)]"
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
      ) : (
        <Image
          src={posterSrc}
          alt=""
          fill
          priority
          sizes="100vw"
          className="pointer-events-none object-cover object-center"
          aria-hidden
        />
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-baba-black/80 via-baba-black/45 to-baba-black/90" />

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-baba-black/80 to-transparent md:h-32"
        aria-hidden
      />

      {festive ? (
        <NewYearsEve animate={useVideo && isReady} />
      ) : (
        <StandardHero isReady={isReady} reducedMotion={!useVideo} />
      )}
    </section>
  );
}

function StandardHero({ isReady, reducedMotion }: { isReady: boolean; reducedMotion: boolean }) {
  const { openModal } = useBooking();

  return (
    <>
      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center justify-center text-center">
        <motion.h1
          className="pb-1 font-cormorant text-7xl font-light italic tracking-wide text-baba-cream sm:text-8xl md:pb-2 md:text-[10rem] [backface-visibility:hidden] [transform:translateZ(0)]"
          initial={false}
          animate={
            isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }
          }
          transition={reducedMotion ? { duration: 0 } : babaReveal}
        >
          Baba
        </motion.h1>

        <p className="mt-6 w-full max-w-xl px-2 font-trajan text-[0.7rem] font-semibold uppercase leading-[1.85] tracking-[0.22em] text-white [text-shadow:0_1px_18px_rgba(0,0,0,0.55)] sm:mt-7 sm:text-xs sm:tracking-[0.24em] md:mt-8 md:max-w-2xl md:text-sm md:tracking-[0.26em]">
          <PhraseTagline active={isReady} reducedMotion={reducedMotion} />
        </p>

        <motion.div
          className="mt-8 flex flex-col items-center gap-4 md:mt-10"
          initial={false}
          animate={
            isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }
          }
          transition={reducedMotion ? { duration: 0 } : { duration: 0.8, delay: CTA_DELAY, ease: silkEase }}
        >
          <Button onClick={openModal} className="px-10 py-4 text-xl">
            Book a Table
          </Button>
          <p className="font-inter text-[11px] uppercase tracking-[0.2em] text-baba-cream/60">
            <span className="text-baba-gold-light">⭐ 5</span>
            {' · Rated on Google Reviews'}
          </p>
        </motion.div>
        <ClosureNotice />
      </div>

      <div className="hero-scroll-hint absolute bottom-8 z-10 hidden flex-col items-center gap-2 md:flex">
        <span className="font-inter text-[10px] uppercase tracking-[0.34em] text-baba-cream/55">
          Scroll Down
        </span>
        <ChevronDown className="text-baba-cream/55" size={22} strokeWidth={1.5} />
      </div>
    </>
  );
}

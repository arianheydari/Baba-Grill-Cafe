'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useBooking } from '@/lib/hooks/useBooking';

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } },
};

export default function Hero() {
  const { openModal } = useBooking();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncPlayback = () => {
      if (motionMq.matches) {
        video.pause();
        return;
      }
      video.play().catch(() => {});
    };

    syncPlayback();
    motionMq.addEventListener('change', syncPlayback);
    return () => motionMq.removeEventListener('change', syncPlayback);
  }, []);

  return (
    <section className="relative flex min-h-screen min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 text-center">
      {/* Looping video background — full quality from /public */}
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden
        tabIndex={-1}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      >
        <source src="/Hero.mp4" type="video/mp4" />
      </video>

      {/* Gradient overlay — keeps text readable on all screen sizes */}
      <div className="absolute inset-0 bg-gradient-to-b from-baba-black/80 via-baba-black/45 to-baba-black/90" />

      {/* Bottom fade — seamless handoff into Our Story */}
      <div
        className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-baba-black via-baba-black/90 to-transparent md:h-56"
        aria-hidden
      />

      {/* Content */}
      <motion.div
        className="relative z-10 flex flex-col items-center"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.2 } } }}
      >
        <motion.p
          variants={item}
          dir="rtl"
          lang="fa"
          className="mb-2 font-nastaliq text-2xl text-baba-gold"
        >
          خوش آمدید
        </motion.p>

        <motion.h1
          variants={item}
          className="font-cormorant text-8xl font-light italic tracking-wide text-baba-cream md:text-[10rem]"
        >
          Baba
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-1 font-inter text-sm uppercase tracking-[0.4em] text-baba-gold"
        >
          Cafe &amp; Grill
        </motion.p>

        <motion.hr
          variants={item}
          className="my-6 w-full max-w-xs border-baba-gold/40"
        />

        <motion.p
          variants={item}
          className="max-w-lg font-cormorant text-xl italic text-baba-cream/80 md:text-2xl"
        >
          Authentic Persian flavours, crafted with love in the heart of
          Manchester.
        </motion.p>

        <motion.button
          variants={item}
          onClick={openModal}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          className="mt-8 min-h-[44px] bg-baba-gold px-10 py-4 font-cormorant text-xl italic text-baba-black transition-colors hover:bg-baba-gold-light"
        >
          Book a Table
        </motion.button>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-28 z-10 md:bottom-32"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ChevronDown className="text-baba-gold/60" size={28} />
      </motion.div>
    </section>
  );
}

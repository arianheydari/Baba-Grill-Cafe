'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import SaffronThreads from '@/components/SaffronThreads';
import PersianPattern from '@/components/ui/PersianPattern';

const HINT_SESSION_KEY = 'saffron-hint-dismissed';

export default function SaffronInterlude() {
  const [engineFailed, setEngineFailed] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);
  const [hintOpacity, setHintOpacity] = useState(1);

  useEffect(() => {
    if (typeof sessionStorage === 'undefined') return;
    if (!sessionStorage.getItem(HINT_SESSION_KEY)) {
      setHintVisible(true);
    }
  }, []);

  const dismissHint = useCallback(() => {
    if (!hintVisible) return;
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(HINT_SESSION_KEY, '1');
    }
    setHintOpacity(0);
    window.setTimeout(() => setHintVisible(false), 2000);
  }, [hintVisible]);

  return (
    <section
      className="relative h-[min(100dvh,920px)] min-h-[560px] w-full overflow-hidden bg-baba-burgundy"
      aria-label="Interactive saffron threads"
      onTouchStart={dismissHint}
    >
      <PersianPattern variant="emboss" opacity={0.14} size={72} />

      {!engineFailed && (
        <SaffronThreads
          onError={() => setEngineFailed(true)}
          onFirstTouch={dismissHint}
        />
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-baba-black/35 via-transparent to-baba-black/45" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="pointer-events-none relative z-10 flex h-full flex-col items-center justify-end px-6 pb-12 text-center md:pb-20"
      >
        <p
          dir="rtl"
          lang="fa"
          className="font-nastaliq text-3xl leading-relaxed text-baba-gold md:text-3xl"
        >
          رشته‌های زعفران
        </p>

        {hintVisible && !engineFailed && (
          <div
            className="mt-4 transition-opacity duration-[2000ms] ease-out md:hidden"
            style={{ opacity: hintOpacity }}
          >
            <p
              dir="rtl"
              lang="fa"
              className="font-nastaliq text-lg text-baba-gold/85"
            >
              لمس کنید و بکشید
            </p>
            <p className="mt-1 font-inter text-xs tracking-wide text-baba-cream/55">
              Tap and drag through the threads
            </p>
          </div>
        )}

        <h2 className="mt-3 hidden font-cormorant text-3xl font-light tracking-wide text-baba-cream md:block md:text-4xl">
          Trace the Threads
        </h2>
        <p className="mt-3 hidden max-w-md font-inter text-sm text-baba-cream/70 md:block md:text-base">
          Drag through the field — each stroke parts the saffron and leaves a
          lasting path beneath.
        </p>
      </motion.div>
    </section>
  );
}

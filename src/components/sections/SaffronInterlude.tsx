'use client';

import SaffronThreads from '@/components/SaffronThreads';

/**
 * Atmospheric saffron-thread canvas between Our Story and Explore Our Menu.
 * Move the cursor or tap to interact.
 */
export default function SaffronInterlude() {
  return (
    <section
      className="relative min-h-[36vh] min-h-[36dvh] overflow-hidden bg-baba-black md:min-h-[44vh] md:min-h-[44dvh]"
      aria-label="Saffron accent"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-20 bg-gradient-to-b from-baba-charcoal to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-baba-black to-transparent" />

      <SaffronThreads className="opacity-90" />

      <div className="pointer-events-none relative z-20 flex min-h-[36vh] min-h-[36dvh] items-center justify-center md:min-h-[44vh] md:min-h-[44dvh]">
        <p
          dir="rtl"
          lang="fa"
          className="select-none font-nastaliq text-3xl text-baba-gold/30 md:text-5xl"
        >
          زعفران
        </p>
      </div>
    </section>
  );
}

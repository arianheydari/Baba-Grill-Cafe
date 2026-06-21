'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import FadeInUp from '@/components/ui/FadeInUp';
import Button from '@/components/ui/Button';
import PersianPattern from '@/components/ui/PersianPattern';

function BookLoadingFallback() {
  return (
    <div className="flex h-[75vh] flex-col items-center justify-center gap-4">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-baba-gold/25 border-t-baba-gold" />
      <p className="font-inter text-xs text-baba-cream/40">
        Loading experience...
      </p>
    </div>
  );
}

const MenuBook = dynamic(() => import('@/components/three/MenuBook'), {
  ssr: false,
  loading: () => <BookLoadingFallback />,
});

export default function MenuBookSection() {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-baba-black py-20 md:py-24"
    >
      <PersianPattern opacity={0.05} />

      <div className="relative mx-auto max-w-6xl px-6 text-center">
        <FadeInUp>
          <p
            dir="rtl"
            lang="fa"
            className="font-nastaliq text-xl text-baba-gold"
          >
            طعم اصیل
          </p>
          <h2 className="mt-2 font-cormorant text-4xl italic text-baba-cream md:text-5xl">
            Explore Our Menu
          </h2>
          <p className="mx-auto mt-3 max-w-md font-inter text-sm text-baba-cream/50">
            Leaf through our handcrafted menu — from charcoal grills to
            slow-cooked Persian classics.
          </p>
        </FadeInUp>
      </div>

      <div className="relative mt-8">
        <MenuBook inView={inView} />
      </div>

      <div className="relative mt-8 flex justify-center">
        <Button href="/menu" variant="outline">
          View Full Menu
        </Button>
      </div>
    </section>
  );
}

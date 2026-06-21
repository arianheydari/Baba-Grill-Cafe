'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import FadeInUp from '@/components/ui/FadeInUp';
import Button from '@/components/ui/Button';
import PersianPattern from '@/components/ui/PersianPattern';
import MenuBookSkeleton from '@/components/_archive/menu-book/menu/MenuBookSkeleton';

const MenuBook = dynamic(
  () => import('@/components/_archive/menu-book/three/MenuBook'),
  {
    ssr: false,
    loading: () => <MenuBookSkeleton />,
  },
);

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
      className="relative overflow-hidden bg-baba-black py-16 md:py-20 lg:py-24"
      aria-label="Explore our menu"
    >
      <PersianPattern opacity={0.05} />

      <div className="relative mx-auto max-w-6xl px-4 text-center sm:px-6">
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
            Discover our signatures — from charcoal grills to slow-cooked
            Persian classics.
          </p>
        </FadeInUp>
      </div>

      <div className="relative mt-6 md:mt-8">
        <MenuBook inView={inView} />
      </div>

      <div className="relative mt-6 flex justify-center md:mt-8">
        <Button href="/menu" variant="outline">
          View Full Menu
        </Button>
      </div>
    </section>
  );
}

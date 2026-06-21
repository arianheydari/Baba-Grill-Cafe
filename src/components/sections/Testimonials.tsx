'use client';

import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import PersianPattern from '@/components/ui/PersianPattern';
import SectionHeader from '@/components/ui/SectionHeader';
import StaggerContainer, { staggerItem } from '@/components/ui/StaggerContainer';
import { testimonials } from '@/lib/data/testimonials';

export default function Testimonials() {
  return (
    <section className="relative overflow-hidden bg-baba-burgundy py-20 md:py-28">
      <PersianPattern opacity={0.08} />
      <div className="relative mx-auto max-w-6xl px-6">
        <SectionHeader
          persian="نظرات مهمانان"
          title="What Our Guests Say"
        />

        <StaggerContainer className="mt-14 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <motion.figure
              key={t.id}
              variants={staggerItem}
              className="relative border border-baba-gold/20 bg-baba-black/40 p-8"
            >
              <span className="absolute left-5 top-1 font-cormorant text-7xl leading-none text-baba-gold/30">
                &ldquo;
              </span>
              <div className="relative flex gap-1">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className="fill-baba-gold text-baba-gold"
                  />
                ))}
              </div>
              <blockquote className="relative mt-4 font-cormorant text-lg italic text-baba-cream/90">
                {t.quote}
              </blockquote>
              <figcaption className="mt-4">
                <p className="font-inter text-sm font-medium text-baba-cream">
                  {t.name}
                </p>
                <p className="font-inter text-xs uppercase tracking-widest text-baba-gold/60">
                  {t.label}
                </p>
              </figcaption>
            </motion.figure>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

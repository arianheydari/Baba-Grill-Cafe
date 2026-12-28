'use client';

import { usePrefersReducedMotion } from '@/lib/hooks/usePrefersReducedMotion';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Star } from 'lucide-react';
import PersianPattern from '@/components/ui/PersianPattern';
import SectionHeader from '@/components/ui/SectionHeader';
import StaggerContainer, { staggerItem } from '@/components/ui/StaggerContainer';
import { contactInfo } from '@/lib/data/hours';
import { testimonials } from '@/lib/data/testimonials';

function AnimatedStars({ rating }: { rating: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <div ref={ref} className="flex gap-1">
      {Array.from({ length: rating }).map((_, i) => (
        <motion.div
          key={i}
          initial={prefersReducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
          animate={
            prefersReducedMotion || isInView
              ? { opacity: 1, scale: 1 }
              : { opacity: 0, scale: 0.5 }
          }
          transition={
            prefersReducedMotion
              ? {}
              : { delay: i * 0.08, duration: 0.3, ease: 'backOut' }
          }
        >
          <Star size={16} className="fill-baba-gold text-baba-gold" />
        </motion.div>
      ))}
    </div>
  );
}

export default function Testimonials() {
  return (
    <section className="relative overflow-hidden bg-baba-burgundy py-20 md:py-28">
      <PersianPattern opacity={0.08} />
      <div className="relative mx-auto max-w-6xl px-6">
        <SectionHeader
          persian="نظرات مهمانان"
          title="What Our Guests Say"
        />

        <StaggerContainer className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {testimonials.map((t) => (
            <motion.figure
              key={t.id}
              variants={staggerItem}
              className="relative border border-baba-gold/20 bg-baba-black/40 p-8"
            >
              <span className="absolute left-5 top-1 font-cormorant text-7xl leading-none text-baba-gold/30">
                &ldquo;
              </span>
              <AnimatedStars rating={t.rating} />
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

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
          className="mt-12 flex justify-center"
        >
          <motion.a
            href={contactInfo.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex min-h-[44px] items-center justify-center border border-baba-cream/30 px-8 py-3 font-cormorant text-lg italic tracking-wide text-baba-cream transition-colors duration-300 hover:border-baba-gold hover:bg-baba-gold hover:text-baba-black focus:outline-hidden focus-visible:ring-2 focus-visible:ring-baba-gold-light"
          >
            See all reviews on Google
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}

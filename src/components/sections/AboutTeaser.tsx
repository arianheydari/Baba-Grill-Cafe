'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import PersianPattern from '@/components/ui/PersianPattern';

export default function AboutTeaser() {
  return (
    <section className="relative overflow-hidden bg-baba-charcoal py-20 md:py-28">
      <PersianPattern opacity={0.04} />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2 md:gap-16">
        {/* Image */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="order-1 flex justify-center"
        >
          <div
            className="relative aspect-[4/5] w-full max-w-sm border-2 border-baba-gold"
            style={{
              borderRadius: '50% 50% 0 0 / 18% 18% 0 0',
              boxShadow: '12px 12px 0px rgba(196,151,58,0.2)',
            }}
          >
            <Image
              src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80"
              alt="Warm interior of Baba restaurant"
              fill
              sizes="(max-width: 768px) 90vw, 400px"
              className="object-cover"
              style={{ borderRadius: '50% 50% 0 0 / 18% 18% 0 0' }}
            />
          </div>
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="order-2"
        >
          <p
            dir="rtl"
            lang="fa"
            className="text-right font-nastaliq text-xl text-baba-gold md:text-left"
          >
            داستان ما
          </p>
          <h2 className="mt-2 font-cormorant text-4xl italic text-baba-cream">
            A Story Rooted in Persian Tradition
          </h2>
          <p className="mt-5 font-inter text-base leading-relaxed text-baba-cream/70">
            Baba was born from a simple belief — that the richest stories are
            told through food. Named after the Persian word for father, our
            restaurant is a love letter to the flavours, aromas, and warmth of
            Iranian cooking passed down through generations.
          </p>
          <p className="mt-4 font-inter text-base leading-relaxed text-baba-cream/70">
            From slow-cooked khoresh to charcoal-grilled kebabs, every dish on
            our menu carries the soul of Persia — reimagined for the heart of
            Manchester.
          </p>
          <Link
            href="/about"
            className="group mt-7 inline-flex items-center gap-2 font-inter text-sm uppercase tracking-widest text-baba-gold"
          >
            <span className="relative">
              Our Story
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-baba-gold transition-all duration-300 group-hover:w-full" />
            </span>
            <ArrowRight
              size={16}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

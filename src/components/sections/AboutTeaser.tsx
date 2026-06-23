'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const BODY_PARAGRAPHS = [
  'Our journey is rooted in a passion for sharing the rich flavours of Persian and Mediterranean cuisine. Drawing inspiration from recipes passed down through generations, we combine traditional ingredients, fresh produce, and modern cooking to create dishes that feel both familiar and exciting.',
  'At Baba, every guest is welcomed like family. Whether you\u2019re joining us for breakfast, brunch, lunch, or dinner, our goal is simple: to serve honest food, warm hospitality, and create a place where friends and families can gather, relax, and enjoy time together.',
];

export default function AboutTeaser() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const paragraphs = Array.from(
      section.querySelectorAll<HTMLParagraphElement>('p[data-story-reveal="true"]'),
    );
    if (paragraphs.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => (a.boundingClientRect.top - b.boundingClientRect.top));

        // Optional stagger: cascade when multiple enter together.
        for (let i = 0; i < visible.length; i++) {
          const el = visible[i].target as HTMLElement;
          el.style.transitionDelay = `${i * 150}ms`;
          el.classList.add('is-visible');
        }

        for (const entry of entries) {
          if (entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.style.transitionDelay = '0ms';
          el.classList.remove('is-visible');
        }
      },
      { threshold: 0.35 },
    );

    for (const p of paragraphs) observer.observe(p);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="our-story"
      ref={sectionRef}
      className="relative flex min-h-[85vh] scroll-mt-28 items-center overflow-hidden py-20 md:scroll-mt-32 md:py-28"
    >
      <Image
        src="/Our%20story%20.png"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-center"
        aria-hidden
      />

      {/* Overlay — keeps copy readable over the Faravahar */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-baba-black/88 via-baba-black/70 to-baba-black/85"
        aria-hidden
      />

      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="max-w-lg"
        >
          <p
            dir="rtl"
            lang="fa"
            className="font-nastaliq text-xl text-baba-gold md:text-2xl"
          >
            داستان ما
          </p>
          <h2 className="mt-2 font-cormorant text-4xl italic text-baba-cream md:text-5xl">
            Our Story
          </h2>

          <hr className="mx-auto mt-5 w-16 border-baba-gold/40" />

          <div className="mt-6 space-y-5">
            <p
              data-story-reveal="true"
              className="our-story-reveal font-cormorant text-lg italic leading-relaxed text-baba-cream md:text-xl md:leading-relaxed"
            >
              The word{' '}
              <span className="text-baba-gold not-italic">Baba</span> means
              father—a symbol of family, tradition, and generosity. Inspired by
              the warmth of Persian hospitality, Baba was created to bring
              people together over great food and memorable experiences.
            </p>

            {BODY_PARAGRAPHS.map((paragraph) => (
              <p
                key={paragraph.slice(0, 32)}
                data-story-reveal="true"
                className="our-story-reveal font-inter text-base leading-7 text-baba-cream/85 md:text-lg"
              >
                {paragraph}
              </p>
            ))}

            <p
              data-story-reveal="true"
              className="our-story-reveal border-t border-baba-gold/20 pt-6 font-cormorant text-xl italic leading-relaxed text-baba-gold-light md:text-2xl"
            >
              Welcome to Baba — where every meal is served with heart.
            </p>
          </div>

          <div className="mt-8 flex justify-center">
          <Link
            href="/about"
            className="group inline-flex items-center gap-2 font-inter text-sm uppercase tracking-widest text-baba-gold"
          >
            <span className="relative">
              Meet the Team
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-baba-gold transition-all duration-300 group-hover:w-full" />
            </span>
            <ArrowRight
              size={16}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

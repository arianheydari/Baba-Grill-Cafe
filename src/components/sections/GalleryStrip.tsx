'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';

const images = [
  {
    src: '/Bottom/IMG_7524.webp',
    alt: 'Baba bar with craft beer taps and spirits',
  },
  {
    src: '/Bottom/IMG_7541.webp',
    alt: 'Specialty coffee beans and syrups on display',
  },
  {
    src: '/Bottom/IMG_7542.webp',
    alt: 'Faema espresso machine at the coffee bar',
  },
  {
    src: '/Bottom/IMG_7543.webp',
    alt: 'Persian gold calligraphy wall art in the restaurant',
  },
] as const;

export default function GalleryStrip() {
  return (
    <section className="bg-baba-black">
      <motion.div
        initial={{ opacity: 0, x: -60 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="flex snap-x snap-mandatory overflow-x-auto md:overflow-hidden"
      >
        {images.map((image) => (
          <div
            key={image.src}
            className="group relative h-64 w-4/5 shrink-0 snap-start overflow-hidden sm:w-1/2 md:w-1/4"
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(max-width: 768px) 80vw, 25vw"
              loading="lazy"
              className="object-cover grayscale-[30%] transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0"
            />
            <div className="absolute inset-0 bg-baba-gold/20 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          </div>
        ))}
      </motion.div>
    </section>
  );
}

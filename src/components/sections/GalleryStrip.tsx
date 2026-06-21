'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';

const images = [
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&q=80',
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&q=80',
  'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400&q=80',
  'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?w=400&q=80',
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&q=80',
];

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
        {images.map((src, i) => (
          <div
            key={src}
            className="group relative h-64 w-4/5 shrink-0 snap-start overflow-hidden sm:w-2/5 md:w-1/5"
          >
            <Image
              src={src}
              alt={`Baba gallery image ${i + 1}`}
              fill
              sizes="(max-width: 768px) 80vw, 20vw"
              className="object-cover grayscale-[30%] transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0"
            />
            <div className="absolute inset-0 bg-baba-gold/20 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          </div>
        ))}
      </motion.div>
    </section>
  );
}

'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useBooking } from '@/lib/hooks/useBooking';
import PersianPattern from '@/components/ui/PersianPattern';

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } },
};

export default function Hero() {
  const { openModal } = useBooking();

  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      {/* Background image */}
      <Image
        src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1920&q=80"
        alt="Baba Cafe & Grill dining ambiance"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-baba-black/80 via-baba-black/40 to-baba-black/90" />
      {/* Persian pattern overlay */}
      <PersianPattern opacity={0.08} />

      {/* Content */}
      <motion.div
        className="relative z-10 flex flex-col items-center"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.2 } } }}
      >
        <motion.p
          variants={item}
          dir="rtl"
          lang="fa"
          className="mb-2 font-nastaliq text-2xl text-baba-gold"
        >
          خوش آمدید
        </motion.p>

        <motion.h1
          variants={item}
          className="font-cormorant text-8xl font-light italic tracking-wide text-baba-cream md:text-[10rem]"
        >
          Baba
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-1 font-inter text-sm uppercase tracking-[0.4em] text-baba-gold"
        >
          Cafe &amp; Grill
        </motion.p>

        <motion.hr
          variants={item}
          className="my-6 w-full max-w-xs border-baba-gold/40"
        />

        <motion.p
          variants={item}
          className="max-w-lg font-cormorant text-xl italic text-baba-cream/80 md:text-2xl"
        >
          Authentic Persian flavours, crafted with love in the heart of
          Manchester.
        </motion.p>

        <motion.button
          variants={item}
          onClick={openModal}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          className="mt-8 min-h-[44px] bg-baba-gold px-10 py-4 font-cormorant text-xl italic text-baba-black transition-colors hover:bg-baba-gold-light"
        >
          Book a Table
        </motion.button>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 z-10"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ChevronDown className="text-baba-gold/60" size={28} />
      </motion.div>
    </section>
  );
}

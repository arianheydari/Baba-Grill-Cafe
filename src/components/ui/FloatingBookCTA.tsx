'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarCheck } from 'lucide-react';
import { useBooking } from '@/lib/hooks/useBooking';

const SCROLL_THRESHOLD = 0.2;

export default function FloatingBookCTA() {
  const { openModal } = useBooking();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const threshold = window.innerHeight * SCROLL_THRESHOLD;

    const onScroll = () => {
      setVisible(window.scrollY > threshold);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          key="floating-cta"
          onClick={openModal}
          aria-label="Book a table"
          initial={{ opacity: 0, y: 12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.95 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className={[
            'hidden md:flex',
            'fixed bottom-8 right-8 z-50',
            'items-center gap-2.5',
            'rounded-full',
            'bg-baba-gold/90 backdrop-blur-xs',
            'px-6 py-3.5',
            'font-inter text-sm font-medium uppercase tracking-widest text-baba-black',
            'shadow-[0_4px_24px_rgba(196,151,58,0.35)]',
            'min-h-[44px]',
            'transition-shadow hover:shadow-[0_6px_32px_rgba(196,151,58,0.55)]',
            'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-baba-gold focus-visible:ring-offset-2 focus-visible:ring-offset-baba-black',
          ].join(' ')}
        >
          <CalendarCheck size={16} strokeWidth={2} aria-hidden />
          Book a Table
        </motion.button>
      )}
    </AnimatePresence>
  );
}

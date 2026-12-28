'use client';

import { usePrefersReducedMotion } from '@/lib/hooks/usePrefersReducedMotion';
import { motion } from 'framer-motion';

interface SectionDividerProps {
  className?: string;
}

/**
 * Ornamental divider: two thin horizontal lines flanking a central
 * diamond/star motif. Rendered in baba-gold/40.
 * The central diamond spins once when it enters the viewport.
 */
export default function SectionDivider({ className = '' }: SectionDividerProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <div className={`flex items-center justify-center py-6 md:py-8 ${className}`}>
      <svg
        aria-hidden="true"
        width="240"
        height="24"
        viewBox="0 0 240 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="max-w-xs text-baba-gold/40"
      >
        <line x1="0" y1="12" x2="96" y2="12" stroke="currentColor" strokeWidth="1" />
        <line x1="144" y1="12" x2="240" y2="12" stroke="currentColor" strokeWidth="1" />

        <motion.g
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          initial={{ rotate: 0 }}
          whileInView={prefersReducedMotion ? undefined : { rotate: 360 }}
          viewport={{ once: true, margin: '-20px' }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        >
          <path
            d="M120 2 L126 12 L120 22 L114 12 Z"
            stroke="currentColor"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M110 12 L130 12 M120 4 L120 20"
            stroke="currentColor"
            strokeWidth="0.75"
          />
          <circle cx="120" cy="12" r="2" fill="currentColor" />
        </motion.g>
      </svg>
    </div>
  );
}

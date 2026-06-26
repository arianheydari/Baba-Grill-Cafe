'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import PersianPattern from '@/components/ui/PersianPattern';
import { useBooking } from '@/lib/hooks/useBooking';

/**
 * Timing: enter 0.2 s → hold 0.3 s → exit 0.2 s = ~0.7 s total.
 * We hide the curtain after 0.5 s so the exit animation completes at ~0.7 s.
 */
const HOLD_MS = 500;

export default function NavigationCurtain() {
  const pathname = usePathname();
  const { isOpen: modalOpen } = useBooking();
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const isFirstRender = useRef(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Skip on first page load
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Skip if reduced motion or modal is open
    if (prefersReducedMotion || modalOpen) return;

    setVisible(true);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setVisible(false), HOLD_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="nav-curtain"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-baba-black"
          aria-hidden
        >
          <PersianPattern opacity={0.12} />
          <div className="relative z-10">
            <Image
              src="/logo.webp"
              alt=""
              width={160}
              height={64}
              className="h-16 w-auto object-contain opacity-90"
              priority
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

'use client';

import { usePrefersReducedMotion } from '@/lib/hooks/usePrefersReducedMotion';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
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
  const prefersReducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);
  const [previousPath, setPreviousPath] = useState(pathname);

  if (pathname !== previousPath) {
    setPreviousPath(pathname);
    setVisible(!prefersReducedMotion && !modalOpen);
  }

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => setVisible(false), HOLD_MS);
    return () => clearTimeout(timer);
  }, [pathname, visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="nav-curtain"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          className="fixed inset-0 z-200 flex items-center justify-center bg-baba-black"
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
              preload
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

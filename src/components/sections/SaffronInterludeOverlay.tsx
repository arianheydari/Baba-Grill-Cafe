'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const HINT_SESSION_KEY = 'saffron-hint-dismissed';
/** Ms after reveal-complete before hint appears (copy finishes fading in first). */
const COPY_TO_HINT_DELAY_MS = 1000;
/** Ms hint stays visible before auto-dismiss. */
const HINT_AUTOHIDE_MS = 4000;

interface SaffronInterludeOverlayProps {
  /** True once the particle engine's reveal arc completes. Drives copy fade-in. */
  revealComplete: boolean;
  /** Set true on the first pointer / touch interaction to dismiss the whisper hint. */
  firstInteraction: boolean;
}

/**
 * Decorative copy layer for the SaffronInterlude:
 *   - Persian eyebrow + English line, fades in after reveal
 *   - Whisper hint ("Tap to scatter"), auto-dismisses after 4 s or on first touch
 */
export default function SaffronInterludeOverlay({
  revealComplete,
  firstInteraction,
}: SaffronInterludeOverlayProps) {
  const [hintEligible, setHintEligible] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);
  const [coarsePointer, setCoarsePointer] = useState(false);

  // Read sessionStorage + pointer type on client — safe from SSR
  useEffect(() => {
    const alreadyDismissed = sessionStorage.getItem(HINT_SESSION_KEY) === '1';
    setHintEligible(!alreadyDismissed);
    setCoarsePointer(window.matchMedia('(pointer: coarse)').matches);
  }, []);

  // Delay hint until after copy finishes animating in
  useEffect(() => {
    if (!revealComplete || !hintEligible) return;
    const t = setTimeout(() => setHintVisible(true), COPY_TO_HINT_DELAY_MS);
    return () => clearTimeout(t);
  }, [revealComplete, hintEligible]);

  // Auto-dismiss after display duration
  useEffect(() => {
    if (!hintVisible) return;
    const t = setTimeout(() => {
      setHintVisible(false);
      sessionStorage.setItem(HINT_SESSION_KEY, '1');
    }, HINT_AUTOHIDE_MS);
    return () => clearTimeout(t);
  }, [hintVisible]);

  // Dismiss immediately on first pointer / touch
  useEffect(() => {
    if (!firstInteraction) return;
    setHintVisible(false);
    sessionStorage.setItem(HINT_SESSION_KEY, '1');
  }, [firstInteraction]);

  return (
    <div
      className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end pb-16 md:pb-20"
      aria-hidden="true"
    >
      {/* Copy stack — Farsi eyebrow + English line */}
      <AnimatePresence>
        {revealComplete && (
          <motion.div
            key="saffron-copy"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="flex flex-col items-center gap-2 text-center"
          >
            <p
              dir="rtl"
              lang="fa"
              className="font-nastaliq text-xl text-baba-gold md:text-2xl"
            >
              رشته‌های زعفران
            </p>
            <p className="max-w-[90vw] font-cormorant text-lg italic text-baba-cream/70 md:max-w-sm md:text-xl">
              The thread that colours every dish.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Whisper hint — single session, coarse / fine pointer aware */}
      <AnimatePresence>
        {hintVisible && (
          <motion.p
            key="saffron-whisper"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-5 font-inter text-xs uppercase tracking-[0.2em] text-baba-cream/30"
          >
            {coarsePointer ? 'Tap to scatter' : 'Drag to scatter'}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

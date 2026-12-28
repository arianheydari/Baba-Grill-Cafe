'use client';

import { ArrowRight } from 'lucide-react';
import ClosureNotice from '@/components/ui/ClosureNotice';
import { useBooking } from '@/lib/hooks/useBooking';
import Fireworks from './Fireworks';
import styles from './NewYearsEve.module.css';

export default function NewYearsEve({ animate }: { animate: boolean }) {
  const { openModal } = useBooking();

  return (
    <>
      <div aria-hidden className={styles.vignette} />
      {animate && <Fireworks />}
      <div className={styles.invitation}>
        <h1>
          <span className={styles.occasion}>New Year’s Eve at</span>{' '}
          <span className={styles.name}>Baba</span>
        </h1>
        <p className={styles.tagline}>Persian flavours. Golden skies.</p>
        <p className={styles.date}>
          <time dateTime="2026-12-31">31 December</time>
          <span aria-hidden className={styles.star} />
          Fireworks Night
        </p>
        <button type="button" className={styles.reserve} onClick={openModal}>
          Reserve Your Table <ArrowRight aria-hidden size={18} strokeWidth={1.4} />
        </button>
      </div>
      <div className={styles.closure}>
        <ClosureNotice />
      </div>
    </>
  );
}

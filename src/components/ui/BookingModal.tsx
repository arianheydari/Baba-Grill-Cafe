'use client';

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, X } from 'lucide-react';
import { useBooking } from '@/lib/hooks/useBooking';

/** Build 12:00 → 22:00 in 30-minute increments. */
function buildTimeOptions(): string[] {
  const times: string[] = [];
  for (let h = 12; h <= 22; h++) {
    times.push(`${String(h).padStart(2, '0')}:00`);
    if (h !== 22) times.push(`${String(h).padStart(2, '0')}:30`);
  }
  return times;
}

const partySizes = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10+'];

function CornerOrnament({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      className={`absolute text-baba-gold ${className}`}
    >
      <path d="M1 1 L1 14 M1 1 L14 1" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export default function BookingModal() {
  const { isOpen, closeModal } = useBooking();
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const panelRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  const baseId = useId();
  const times = useMemo(buildTimeOptions, []);
  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Escape to close + lock body scroll while open.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // focus first field shortly after open
    const t = window.setTimeout(() => firstFieldRef.current?.focus(), 50);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(t);
    };
  }, [isOpen, closeModal]);

  // Reset form state when fully closed.
  useEffect(() => {
    if (!isOpen) {
      const t = window.setTimeout(() => {
        setSubmitted(false);
        setName('');
        setEmail('');
      }, 300);
      return () => window.clearTimeout(t);
    }
  }, [isOpen]);

  // Simple focus trap.
  const onKeyDownTrap = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !panelRef.current) return;
    const focusable = panelRef.current.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    window.setTimeout(() => closeModal(), 3000);
  };

  const fieldClass =
    'w-full min-h-[44px] bg-baba-black text-baba-cream border border-baba-gold/30 px-4 py-2 font-inter text-sm placeholder:text-baba-cream/30 focus:outline-none focus:border-baba-gold transition-colors';
  const labelClass =
    'block font-inter text-xs uppercase tracking-widest text-baba-cream/60 mb-1.5';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-baba-black/95 backdrop-blur-[4px]"
            onClick={closeModal}
            aria-hidden="true"
          />

          {/* Panel */}
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${baseId}-title`}
            onKeyDown={onKeyDownTrap}
            className="relative z-10 w-full max-w-lg border-2 border-baba-gold bg-baba-charcoal p-8 shadow-2xl"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          >
            <CornerOrnament className="left-1.5 top-1.5" />
            <CornerOrnament className="right-1.5 top-1.5 rotate-90" />
            <CornerOrnament className="bottom-1.5 left-1.5 -rotate-90" />
            <CornerOrnament className="bottom-1.5 right-1.5 rotate-180" />

            <button
              type="button"
              onClick={closeModal}
              aria-label="Close reservation form"
              className="absolute right-4 top-4 text-baba-cream transition-colors hover:text-baba-gold"
            >
              <X size={22} />
            </button>

            {submitted ? (
              <div className="flex flex-col items-center py-10 text-center">
                <CheckCircle className="text-baba-gold" size={56} />
                <h2 className="mt-5 font-cormorant text-3xl italic text-baba-cream">
                  Thank you, {name || 'Guest'}
                </h2>
                <p className="mt-3 font-inter text-sm text-baba-cream/70">
                  We’ll confirm your reservation at{' '}
                  <span className="text-baba-gold">
                    {email || 'your email'}
                  </span>{' '}
                  shortly.
                </p>
              </div>
            ) : (
              <>
                <div className="mb-6 text-center">
                  <p
                    dir="rtl"
                    lang="fa"
                    className="font-nastaliq text-base text-baba-gold"
                  >
                    رزرو میز
                  </p>
                  <h2
                    id={`${baseId}-title`}
                    className="mt-1 font-cormorant text-3xl italic text-baba-cream"
                  >
                    Reserve Your Table
                  </h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor={`${baseId}-name`} className={labelClass}>
                      Full Name
                    </label>
                    <input
                      ref={firstFieldRef}
                      id={`${baseId}-name`}
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={fieldClass}
                      aria-label="Full Name"
                    />
                  </div>

                  <div>
                    <label htmlFor={`${baseId}-email`} className={labelClass}>
                      Email Address
                    </label>
                    <input
                      id={`${baseId}-email`}
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={fieldClass}
                      aria-label="Email Address"
                    />
                  </div>

                  <div>
                    <label htmlFor={`${baseId}-phone`} className={labelClass}>
                      Phone Number
                    </label>
                    <input
                      id={`${baseId}-phone`}
                      type="tel"
                      required
                      className={fieldClass}
                      aria-label="Phone Number"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor={`${baseId}-date`} className={labelClass}>
                        Date
                      </label>
                      <input
                        id={`${baseId}-date`}
                        type="date"
                        required
                        min={today}
                        className={`${fieldClass} [color-scheme:dark]`}
                        aria-label="Reservation Date"
                      />
                    </div>
                    <div>
                      <label htmlFor={`${baseId}-time`} className={labelClass}>
                        Time
                      </label>
                      <select
                        id={`${baseId}-time`}
                        required
                        defaultValue=""
                        className={fieldClass}
                        aria-label="Reservation Time"
                      >
                        <option value="" disabled>
                          Select
                        </option>
                        {times.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor={`${baseId}-party`} className={labelClass}>
                      Party Size
                    </label>
                    <select
                      id={`${baseId}-party`}
                      required
                      defaultValue=""
                      className={fieldClass}
                      aria-label="Party Size"
                    >
                      <option value="" disabled>
                        Select
                      </option>
                      {partySizes.map((p) => (
                        <option key={p} value={p}>
                          {p} {p === '1' ? 'guest' : 'guests'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor={`${baseId}-notes`} className={labelClass}>
                      Special Requests
                    </label>
                    <textarea
                      id={`${baseId}-notes`}
                      rows={3}
                      placeholder="Dietary requirements, special occasions..."
                      className={`${fieldClass} resize-none`}
                      aria-label="Special Requests"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[44px] bg-baba-gold py-3 font-cormorant text-xl italic text-baba-black transition-colors hover:bg-baba-gold-light"
                  >
                    Reserve Table
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

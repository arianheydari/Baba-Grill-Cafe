'use client';

import { forwardRef } from 'react';
import { MapPin, Phone } from 'lucide-react';
import { PHONE_ONLY_NOTICE } from '@/lib/booking/mode';
import { contactInfo, hours } from '@/lib/data/hours';
import ClosureNotice from './ClosureNotice';

/**
 * Modal content shown while `BOOKINGS_PHONE_ONLY` is set — see
 * RESTORE_ONLINE_BOOKING.md. Replaces the 3-step wizard with a tap-to-call
 * card; the wizard itself is untouched and returns when the flag flips.
 */
const BookingCallPanel = forwardRef<HTMLAnchorElement, { titleId: string }>(
  function BookingCallPanel({ titleId }, ref) {
    return (
      <div className="py-2 text-center">
        <p dir="rtl" lang="fa" className="font-nastaliq text-base text-baba-gold">
          رزرو میز
        </p>
        <h2
          id={titleId}
          className="mt-1 font-cormorant text-3xl italic text-baba-cream"
        >
          Reserve by Phone
        </h2>

        <p className="mx-auto mt-3 max-w-sm font-inter text-sm leading-relaxed text-baba-cream/70">
          {PHONE_ONLY_NOTICE}
        </p>

        <ClosureNotice />
        <a
          ref={ref}
          href={`tel:${contactInfo.phone.replace(/\s/g, '')}`}
          aria-label={`Call Baba on ${contactInfo.phone} to book a table`}
          className="mt-6 flex min-h-[56px] w-full items-center justify-center gap-3 bg-baba-gold px-6 py-3 font-cormorant text-2xl italic text-baba-black transition-colors hover:bg-baba-gold-light focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-baba-gold focus-visible:ring-offset-2 focus-visible:ring-offset-baba-charcoal"
        >
          <Phone size={20} aria-hidden="true" />
          {contactInfo.phone}
        </a>

        <div className="mt-7 border-t border-baba-gold/15 pt-5">
          <p className="mb-2.5 font-inter text-[10px] uppercase tracking-widest text-baba-cream/50">
            Opening Hours
          </p>
          <dl className="mx-auto max-w-xs space-y-1.5">
            {hours.map((row) => (
              <div
                key={row.label}
                className="flex items-baseline justify-between gap-4 font-inter text-xs"
              >
                <dt className="text-baba-cream/60">{row.label}</dt>
                <dd className="text-baba-cream/85">{row.hours}</dd>
              </div>
            ))}
          </dl>
        </div>

        <a
          href={contactInfo.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center justify-center gap-1.5 font-inter text-xs text-baba-cream/55 transition-colors hover:text-baba-gold"
        >
          <MapPin size={13} aria-hidden="true" />
          {contactInfo.shortAddress}
        </a>
      </div>
    );
  },
);

export default BookingCallPanel;

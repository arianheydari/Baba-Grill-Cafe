'use client';

import { Mail, MapPin, Phone } from 'lucide-react';
import FadeInUp from '@/components/ui/FadeInUp';
import SectionHeader from '@/components/ui/SectionHeader';
import { useBooking } from '@/lib/hooks/useBooking';
import { contactInfo, hours } from '@/lib/data/hours';

export default function HoursLocation() {
  const { openModal } = useBooking();
  const today = new Date().getDay();

  return (
    <section
      id="location"
      className="scroll-mt-28 bg-baba-charcoal py-20 md:scroll-mt-32 md:py-28"
      aria-label="Hours and location"
    >
      <div className="mx-auto max-w-6xl px-6">
        <FadeInUp>
          <SectionHeader persian="پیدایمان کنید" className="mb-12 md:mb-16" />
        </FadeInUp>
      </div>

      <div className="mx-auto grid max-w-6xl gap-12 px-6 md:grid-cols-2 md:gap-16">
        {/* Opening Hours */}
        <FadeInUp>
          <h2 className="font-cormorant text-3xl italic text-baba-cream">
            Opening Hours
          </h2>
          <ul className="mt-6">
            {hours.map((row) => {
              const isToday = row.days.includes(today);
              return (
                <li
                  key={row.label}
                  className="flex items-center justify-between border-b border-baba-gold/15 py-3"
                >
                  <span className="flex items-center gap-2 font-inter text-sm text-baba-cream/80">
                    {isToday && (
                      <span
                        className="inline-block h-2 w-2 rounded-full bg-baba-gold"
                        aria-label="Today"
                      />
                    )}
                    {row.label}
                  </span>
                  <span
                    className={`font-inter text-sm ${
                      row.hours === 'Closed'
                        ? 'text-baba-cream/40'
                        : 'text-baba-cream/80'
                    }`}
                  >
                    {row.hours}
                  </span>
                </li>
              );
            })}
          </ul>

          <button
            onClick={openModal}
            className="mt-8 min-h-[44px] bg-baba-gold px-8 py-3 font-cormorant text-lg italic text-baba-black transition-colors hover:bg-baba-gold-light"
          >
            Book a Table
          </button>
        </FadeInUp>

        {/* Location */}
        <FadeInUp delay={0.15}>
          <h2 className="font-cormorant text-3xl italic text-baba-cream">
            Find Us
          </h2>
          <div className="mt-6 space-y-4">
            <p className="flex items-start gap-3 font-inter text-sm text-baba-cream/80">
              <MapPin size={20} className="mt-0.5 shrink-0 text-baba-gold" />
              {contactInfo.address}
            </p>
            <p className="flex items-center gap-3 font-inter text-sm text-baba-cream/80">
              <Phone size={20} className="shrink-0 text-baba-gold" />
              <a href={`tel:${contactInfo.phone.replace(/\s/g, '')}`}>
                {contactInfo.phone}
              </a>
            </p>
            <p className="flex items-center gap-3 font-inter text-sm text-baba-cream/80">
              <Mail size={20} className="shrink-0 text-baba-gold" />
              <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
            </p>
          </div>

          {/* Map placeholder */}
          <div className="mt-6 flex h-48 flex-col items-center justify-center gap-3 border border-baba-gold/20 bg-baba-black">
            <p className="font-cormorant text-xl italic text-baba-cream/80">
              📍 Find us in Chorlton
            </p>
            <a
              href={contactInfo.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-inter text-xs uppercase tracking-widest text-baba-gold transition-colors hover:text-baba-gold-light"
            >
              Get Directions →
            </a>
          </div>
        </FadeInUp>
      </div>
    </section>
  );
}

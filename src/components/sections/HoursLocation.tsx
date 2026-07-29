'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Mail, MapPin, Phone } from 'lucide-react';
import FadeInUp from '@/components/ui/FadeInUp';
import SectionHeader from '@/components/ui/SectionHeader';
import PersianPattern from '@/components/ui/PersianPattern';
import Button from '@/components/ui/Button';
import { useBooking } from '@/lib/hooks/useBooking';
import { contactInfo, hours } from '@/lib/data/hours';

interface RestaurantStatus {
  isOpen: boolean;
  closingTime: string;
  nextOpening: string;
}

function getRestaurantStatus(): RestaurantStatus {
  try {
    const now = new Date();
    // Convert to UK time to handle timezone differences safely
    const ukTimeString = now.toLocaleString('en-US', { timeZone: 'Europe/London' });
    const ukDate = new Date(ukTimeString);
    const day = ukDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
    const hrs = ukDate.getHours();
    const mins = ukDate.getMinutes();
    const totalMinutes = hrs * 60 + mins;

    const isWeekendRange = [5, 6, 0].includes(day); // Friday, Saturday, Sunday
    const startMinutes = 11 * 60; // 11:00 AM
    const endMinutes = isWeekendRange ? 23 * 60 : 22 * 60 + 30; // 11:00 PM or 10:30 PM

    const isOpen = totalMinutes >= startMinutes && totalMinutes < endMinutes;
    
    const closingTimeStr = isWeekendRange ? '11:00 PM' : '10:30 PM';
    const nextOpeningStr = '11:00 AM';

    return {
      isOpen,
      closingTime: closingTimeStr,
      nextOpening: nextOpeningStr,
    };
  } catch {
    // Fallback in case of locale or timezone calculation errors
    return {
      isOpen: true,
      closingTime: '10:30 PM',
      nextOpening: '11:00 AM',
    };
  }
}

export default function HoursLocation() {
  const { openModal } = useBooking();
  const prefersReducedMotion = useReducedMotion();
  const [today, setToday] = useState<number>(-1);
  const [status, setStatus] = useState<RestaurantStatus | null>(null);

  useEffect(() => {
    // Set today's day index on the client side to avoid hydration mismatches
    const now = new Date();
    const ukTimeString = now.toLocaleString('en-US', { timeZone: 'Europe/London' });
    const ukDate = new Date(ukTimeString);
    setToday(ukDate.getDay());

    setStatus(getRestaurantStatus());
    
    // Check status every minute
    const interval = setInterval(() => {
      setStatus(getRestaurantStatus());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section
      id="location"
      className="relative scroll-mt-28 overflow-hidden bg-baba-charcoal py-20 md:scroll-mt-32 md:py-28"
      aria-label="Hours and location"
    >
      {/* Persian star motif background overlay */}
      <PersianPattern opacity={0.03} size={80} />

      {/* Warm ember radial glow radiating from bottom-center */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-[350px] w-[600px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-baba-ember/10 via-baba-ember/3 to-transparent blur-3xl" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <FadeInUp>
          <SectionHeader persian="پیدایمان کنید" className="mb-12 md:mb-16" />
        </FadeInUp>
      </div>

      <div className="relative z-10 mx-auto grid max-w-5xl gap-10 px-6 md:grid-cols-2 md:gap-12">
        {/* Opening Hours Card */}
        <FadeInUp>
          <div className="relative flex h-full flex-col items-center rounded-t-[100px] border border-baba-gold/15 bg-baba-black/40 p-8 text-center backdrop-blur-sm shadow-2xl transition-all duration-500 hover:border-baba-gold/25 md:rounded-t-[140px] md:p-12">
            {/* Arch decorative top element */}
            <div className="absolute top-6 h-8 w-16 rounded-t-full border-t border-x border-baba-gold/20 opacity-40" />

            {/* Live Status Badge */}
            <div className="mt-6 mb-8">
              {status === null ? (
                <div className="inline-flex items-center gap-2 rounded-full border border-baba-gold/10 bg-baba-gold/5 px-3 py-1">
                  <span className="h-2 w-2 rounded-full bg-baba-gold/40 animate-pulse" />
                  <span className="font-inter text-xs uppercase tracking-wider text-baba-cream/40">
                    Checking Status...
                  </span>
                </div>
              ) : status.isOpen ? (
                <motion.div
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1"
                  animate={
                    prefersReducedMotion
                      ? { boxShadow: '0 0 12px rgba(74,222,128,0.35)' }
                      : {
                          boxShadow: [
                            '0 0 6px rgba(74,222,128,0.15)',
                            '0 0 18px rgba(74,222,128,0.45)',
                            '0 0 6px rgba(74,222,128,0.15)',
                          ],
                        }
                  }
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  <span className="font-inter text-xs font-medium uppercase tracking-wider text-emerald-400">
                    Open Now • Serving until {status.closingTime}
                  </span>
                </motion.div>
              ) : (
                <div
                  className="inline-flex items-center gap-2 rounded-full border border-baba-ember/20 bg-baba-ember/10 px-3 py-1"
                  style={{ boxShadow: '0 0 12px rgba(248,113,113,0.25)' }}
                >
                  <span className="relative flex h-2 w-2">
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-baba-ember" />
                  </span>
                  <span className="font-inter text-xs font-medium uppercase tracking-wider text-baba-ember-soft">
                    Closed • Opens at {status.nextOpening}
                  </span>
                </div>
              )}
            </div>

            <h3 className="font-cormorant text-3xl italic text-baba-cream">
              Opening Hours
            </h3>
            
            <ul className="mt-8 w-full max-w-sm space-y-4">
              {hours.map((row) => {
                const isToday = row.days.includes(today);
                return (
                  <li
                    key={row.label}
                    className={`flex items-center justify-between border-b border-baba-gold/10 pb-3 transition-colors duration-300 ${
                      isToday ? 'border-baba-gold/30' : ''
                    }`}
                  >
                    <span className="flex items-center gap-2 font-inter text-sm text-baba-cream/80">
                      {isToday && (
                        <span
                          className="inline-block h-2 w-2 rounded-full bg-baba-gold shadow-[0_0_8px_rgba(196,151,58,0.6)]"
                          aria-label="Today"
                        />
                      )}
                      <span className={isToday ? 'font-medium text-baba-gold' : ''}>
                        {row.label}
                      </span>
                    </span>
                    <span
                      className={`font-inter text-sm ${
                        isToday ? 'font-medium text-baba-gold' : 'text-baba-cream/80'
                      }`}
                    >
                      {row.hours}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-10">
              <Button onClick={openModal}>
                Book a Table
              </Button>
            </div>
          </div>
        </FadeInUp>

        {/* Location / Find Us Card */}
        <FadeInUp delay={0.15}>
          <div className="relative flex h-full flex-col rounded-t-[100px] border border-baba-gold/15 bg-baba-black/40 p-8 backdrop-blur-sm shadow-2xl transition-all duration-500 hover:border-baba-gold/25 md:rounded-t-[140px] md:p-12">
            {/* Arch decorative top element */}
            <div className="absolute top-6 left-1/2 h-8 w-16 -translate-x-1/2 rounded-t-full border-t border-x border-baba-gold/20 opacity-40" />

            <div className="mt-6 text-center">
              <h3 className="font-cormorant text-3xl italic text-baba-cream">
                Find Us
              </h3>
            </div>

            <div className="mt-8 space-y-5">
              <div className="flex items-start gap-4 font-inter text-sm text-baba-cream/80">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-baba-gold/20 bg-baba-black/50 text-baba-gold">
                  <MapPin size={18} />
                </div>
                <div className="flex flex-col pt-1">
                  <span className="text-xs font-medium uppercase tracking-wider text-baba-gold/60">Address</span>
                  <span className="mt-0.5 leading-relaxed">{contactInfo.address}</span>
                </div>
              </div>

              <div className="flex items-start gap-4 font-inter text-sm text-baba-cream/80">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-baba-gold/20 bg-baba-black/50 text-baba-gold">
                  <Phone size={18} />
                </div>
                <div className="flex flex-col pt-1">
                  <span className="text-xs font-medium uppercase tracking-wider text-baba-gold/60">Phone</span>
                  <a
                    href={`tel:${contactInfo.phone.replace(/\s/g, '')}`}
                    className="mt-0.5 transition-colors duration-300 hover:text-baba-gold"
                  >
                    {contactInfo.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 font-inter text-sm text-baba-cream/80">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-baba-gold/20 bg-baba-black/50 text-baba-gold">
                  <Mail size={18} />
                </div>
                <div className="flex flex-col pt-1">
                  <span className="text-xs font-medium uppercase tracking-wider text-baba-gold/60">Email</span>
                  <a
                    href={`mailto:${contactInfo.email}`}
                    className="mt-0.5 transition-colors duration-300 hover:text-baba-gold"
                  >
                    {contactInfo.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Google Maps embed */}
            <div className="mt-8 overflow-hidden rounded-xl border-2 border-double border-baba-gold/30 bg-baba-black shadow-lg">
              <iframe
                src={contactInfo.mapsEmbedUrl}
                title="Baba Cafe & Grill location on Google Maps"
                className="block w-full border-0 aspect-[4/3] md:aspect-[16/10] lg:aspect-[16/9]"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
              <div className="border-t border-baba-gold/15 bg-baba-black/60 px-4 py-3 text-center">
                <a
                  href={contactInfo.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-inter text-xs uppercase tracking-widest text-baba-gold transition-colors hover:text-baba-gold-light"
                >
                  Get Directions →
                </a>
              </div>
            </div>
          </div>
        </FadeInUp>
      </div>
    </section>
  );
}

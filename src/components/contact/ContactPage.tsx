'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle, Mail, MapPin, Phone } from 'lucide-react';
import { Instagram } from '@/components/ui/SocialIcons';
import PageTransition from '@/components/ui/PageTransition';
import PersianPattern from '@/components/ui/PersianPattern';
import FadeInUp from '@/components/ui/FadeInUp';
import ClosureNotice from '@/components/ui/ClosureNotice';
import { useRestaurantStatus } from '@/lib/hooks/useRestaurantStatus';
import { contactInfo, hours } from '@/lib/data/hours';

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const today = useRestaurantStatus()?.day ?? -1;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  const fieldClass =
    'w-full min-h-[44px] bg-baba-black text-baba-cream border border-baba-gold/30 px-4 py-2 font-inter text-sm placeholder:text-baba-cream/30 focus:outline-hidden focus:border-baba-gold transition-colors';
  const labelClass =
    'block font-inter text-xs uppercase tracking-widest text-baba-cream/60 mb-1.5';

  return (
    <PageTransition>
      {/* Hero */}
      <section className="relative flex h-64 items-center justify-center overflow-hidden bg-baba-charcoal">
        <PersianPattern opacity={0.06} />
        <div className="relative z-10 text-center">
          <p dir="rtl" lang="fa" className="font-nastaliq text-2xl text-baba-gold">
            تماس با ما
          </p>
          <h1 className="mt-1 font-cormorant text-6xl italic text-baba-cream">
            Get in Touch
          </h1>
          <p className="mt-2 font-inter text-sm text-baba-cream/60">
            We&rsquo;d love to hear from you.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-2 md:gap-16">
        {/* Left: Contact info */}
        <FadeInUp>
          <h2 className="font-cormorant text-3xl italic text-baba-cream">
            Visit Us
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
            <p className="flex items-center gap-3 font-inter text-sm text-baba-cream/80">
              <Instagram size={20} className="shrink-0 text-baba-gold" />
              <a
                href={contactInfo.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-baba-gold"
              >
                @babamcr
              </a>
            </p>
          </div>

          {/* Full hours */}
          <h3 className="mt-8 font-cormorant text-2xl italic text-baba-cream">
            Opening Hours
          </h3>
          <ClosureNotice />
          <ul className="mt-4">
            {hours.map((row) => {
              const isToday = row.days.includes(today);
              return (
                <li
                  key={row.label}
                  className="flex items-center justify-between border-b border-baba-gold/15 py-3"
                >
                  <span className="flex items-center gap-2 font-inter text-sm text-baba-cream/80">
                    {isToday && (
                      <span className="inline-block h-2 w-2 rounded-full bg-baba-gold" />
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

          {/* Google Maps embed */}
          <div className="mt-6 overflow-hidden rounded-xl border-2 border-double border-baba-gold/30 bg-baba-black shadow-lg">
            <iframe
              src={contactInfo.mapsEmbedUrl}
              title="Baba Cafe & Grill location on Google Maps"
              className="block w-full border-0 aspect-4/3 md:aspect-16/10 lg:aspect-video"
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
        </FadeInUp>

        {/* Right: Contact form */}
        <FadeInUp delay={0.15}>
          <h2 className="font-cormorant text-3xl italic text-baba-cream">
            Send a Message
          </h2>
          {sent ? (
            <div className="mt-8 flex flex-col items-center border border-baba-gold/30 bg-baba-charcoal p-10 text-center">
              <CheckCircle className="text-baba-gold" size={48} />
              <p className="mt-4 font-cormorant text-2xl italic text-baba-cream">
                Message sent
              </p>
              <p className="mt-2 font-inter text-sm text-baba-cream/70">
                Thank you for reaching out — we&rsquo;ll be in touch soon.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="contact-name" className={labelClass}>
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  className={fieldClass}
                  aria-label="Name"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className={labelClass}>
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  className={fieldClass}
                  aria-label="Email"
                />
              </div>
              <div>
                <label htmlFor="contact-message" className={labelClass}>
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  className={`${fieldClass} resize-none`}
                  aria-label="Message"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[44px] bg-baba-gold py-3 font-cormorant text-xl italic text-baba-black transition-colors hover:bg-baba-gold-light"
              >
                Send Message
              </button>
            </form>
          )}
        </FadeInUp>
      </div>
    </PageTransition>
  );
}

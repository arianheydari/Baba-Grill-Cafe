'use client';

import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { Facebook, Instagram } from '@/components/ui/SocialIcons';
import { useBooking } from '@/lib/hooks/useBooking';
import { contactInfo } from '@/lib/data/hours';
import { BeeMark } from './Logo';

const quickLinks = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/about', label: 'About' },
  { href: '/articles', label: 'Articles' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
];

export default function Footer() {
  const { openModal } = useBooking();

  return (
    <footer className="border-t border-baba-gold/20 bg-baba-black">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-3">
        {/* Col 1 */}
        <div>
          <div className="flex items-center gap-2">
            <BeeMark />
            <span className="font-cormorant text-3xl font-bold italic text-baba-cream">
              Baba
            </span>
          </div>
          <p className="mt-3 font-inter text-sm text-baba-cream/60">
            Authentic Persian Cuisine. Manchester.
          </p>
          <p
            dir="rtl"
            lang="fa"
            className="mt-4 font-nastaliq text-base italic text-baba-gold/70"
          >
            طعم اصیل
          </p>
        </div>

        {/* Col 2 */}
        <div>
          <h3 className="font-cormorant text-xl italic text-baba-cream">
            Quick Links
          </h3>
          <ul className="mt-4 space-y-2">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="font-inter text-sm text-baba-cream/60 transition-colors hover:text-baba-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                onClick={openModal}
                className="font-inter text-sm text-baba-gold transition-colors hover:text-baba-gold-light"
              >
                Book a Table
              </button>
            </li>
          </ul>
        </div>

        {/* Col 3 */}
        <div>
          <h3 className="font-cormorant text-xl italic text-baba-cream">
            Find Us
          </h3>
          <div className="mt-4 flex items-center gap-4">
            <a
              href={contactInfo.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="text-baba-cream/60 transition-colors hover:text-baba-gold"
            >
              <Instagram size={20} />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="text-baba-cream/60 transition-colors hover:text-baba-gold"
            >
              <Facebook size={20} />
            </a>
            <a
              href="https://tripadvisor.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TripAdvisor"
              className="font-inter text-xs uppercase tracking-widest text-baba-cream/60 transition-colors hover:text-baba-gold"
            >
              Tripadvisor
            </a>
          </div>
          <p className="mt-4 flex items-start gap-2 font-inter text-sm text-baba-cream/60">
            <MapPin size={18} className="mt-0.5 shrink-0 text-baba-gold" />
            {contactInfo.shortAddress}
          </p>
          <p className="mt-4 font-inter text-sm text-baba-cream/70">
            DESIGN :{' '}
            <a
              href="https://www.werkstudioo.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-baba-gold"
            >
              Werk Studio
            </a>
          </p>
        </div>
      </div>

      <div className="border-t border-baba-gold/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-5 text-center sm:flex-row">
          <p className="font-inter text-xs text-baba-cream/30">
            © 2025 Baba Cafe &amp; Grill. All rights reserved.
          </p>
          <p className="font-inter text-xs text-baba-cream/30">
            Made with ♥ in Manchester
          </p>
        </div>
      </div>
    </footer>
  );
}

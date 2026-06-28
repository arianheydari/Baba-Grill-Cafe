'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import HamburgerButton from '@/components/ui/HamburgerButton';
import { useScrolled } from '@/lib/hooks/useScrolled';
import { useBooking } from '@/lib/hooks/useBooking';
import Logo from './Logo';

const links = [
  { href: '/#our-story', label: 'Our Story' },
  { href: '/menu', label: 'Food & Drink' },
  { href: '/#location', label: 'Our Location' },
];

export default function Navbar() {
  const scrolled = useScrolled(80);
  const pathname = usePathname();
  const { openModal } = useBooking();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hash, setHash] = useState('');

  useEffect(() => {
    const updateHash = () => setHash(window.location.hash);
    updateHash();
    window.addEventListener('hashchange', updateHash);
    return () => window.removeEventListener('hashchange', updateHash);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href.startsWith('/#')) {
      const target = `#${href.split('#')[1]}`;
      return pathname === '/' && hash === target;
    }
    return pathname.startsWith(href);
  };

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50"
      initial={false}
      animate={{
        backgroundColor: scrolled ? 'rgba(9,8,10,0.95)' : 'rgba(9,8,10,0)',
      }}
      transition={{ duration: 0.3 }}
      style={{
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled
          ? '1px solid rgba(196,151,58,0.3)'
          : '1px solid transparent',
      }}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-6 md:gap-10">
          <Logo />

          {/* Desktop links — beside logo, top left */}
          <ul className="hidden items-center gap-6 md:flex lg:gap-8">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`group relative font-cormorant text-lg italic transition-colors lg:text-xl ${
                    isActive(link.href)
                      ? 'text-baba-gold'
                      : 'text-baba-cream/80 hover:text-baba-gold'
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute -bottom-1 left-0 h-px bg-baba-gold transition-all duration-300 ${
                      isActive(link.href)
                        ? 'w-full'
                        : 'w-0 group-hover:w-full'
                    }`}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Desktop CTA */}
        <button
          onClick={openModal}
          className="hidden min-h-[44px] border border-baba-gold px-5 py-2 font-cormorant text-base italic text-baba-gold transition-colors hover:bg-baba-gold hover:text-baba-black md:inline-flex md:items-center"
        >
          Book a Table
        </button>

        {/* Mobile hamburger — morphs to × when drawer is open */}
        <HamburgerButton
          isOpen={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden"
        />
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-baba-black/70 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              id="mobile-drawer"
              className="fixed right-0 top-0 z-50 flex h-full w-72 max-w-[80%] flex-col bg-baba-charcoal p-6 md:hidden"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3, ease: 'easeOut' }}
            >
              <div className="mb-10 flex items-center justify-between">
                <Logo heightClass="h-10" />
                {/* Secondary close — the hamburger button in the navbar is
                    the primary toggle; this keeps the drawer self-contained */}
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="font-cormorant text-sm italic text-baba-cream/60 transition-colors hover:text-baba-gold"
                >
                  close
                </button>
              </div>

              <ul className="flex flex-col gap-6">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`font-cormorant text-3xl italic transition-colors ${
                        isActive(link.href)
                          ? 'text-baba-gold'
                          : 'text-baba-cream hover:text-baba-gold'
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => {
                  setMobileOpen(false);
                  openModal();
                }}
                className="mt-auto min-h-[44px] w-full bg-baba-gold py-3 font-cormorant text-xl italic text-baba-black transition-colors hover:bg-baba-gold-light"
              >
                Book a Table
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

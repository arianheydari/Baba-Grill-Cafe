'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UtensilsCrossed, CalendarCheck, Phone, MapPin } from 'lucide-react';
import { useBooking } from '@/lib/hooks/useBooking';
import { contactInfo } from '@/lib/data/hours';

const NAV_LABEL = 'font-inter text-[10px] uppercase tracking-widest mt-1 leading-none';

export default function MobileBottomNav() {
  const { openModal } = useBooking();
  const pathname = usePathname();

  const isMenu = pathname === '/menu';

  const iconCls = (active: boolean) =>
    `transition-colors ${active ? 'text-baba-gold' : 'text-baba-cream/50'}`;

  const labelCls = (active: boolean) =>
    `${NAV_LABEL} transition-colors ${active ? 'text-baba-gold' : 'text-baba-cream/50'}`;

  return (
    <nav
      aria-label="Quick actions"
      className={[
        'fixed bottom-0 inset-x-0 z-40',
        'md:hidden',
        'flex items-center justify-around',
        'bg-baba-charcoal/95 backdrop-blur-md',
        'border-t border-baba-gold/20',
        'px-2 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]',
      ].join(' ')}
    >
      {/* Menu */}
      <Link
        href="/menu"
        className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center"
        aria-label="View menu"
        aria-current={isMenu ? 'page' : undefined}
      >
        <UtensilsCrossed size={20} strokeWidth={1.6} className={iconCls(isMenu)} />
        <span className={labelCls(isMenu)}>Menu</span>
      </Link>

      {/* Book */}
      <button
        onClick={openModal}
        className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center"
        aria-label="Book a table"
      >
        <CalendarCheck size={20} strokeWidth={1.6} className={iconCls(false)} />
        <span className={labelCls(false)}>Book</span>
      </button>

      {/* Call */}
      <a
        href={`tel:${contactInfo.phone.replace(/\s/g, '')}`}
        className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center"
        aria-label={`Call us on ${contactInfo.phone}`}
      >
        <Phone size={20} strokeWidth={1.6} className={iconCls(false)} />
        <span className={labelCls(false)}>Call</span>
      </a>

      {/* Find Us */}
      <a
        href="/#location"
        className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center"
        aria-label="Find us — open map"
      >
        <MapPin size={20} strokeWidth={1.6} className={iconCls(false)} />
        <span className={labelCls(false)}>Find Us</span>
      </a>
    </nav>
  );
}

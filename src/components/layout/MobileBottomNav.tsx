'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  CalendarCheck,
  MapPin,
  Phone,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import { useBooking } from '@/lib/hooks/useBooking';
import { useSequentialGlow } from '@/lib/hooks/useSequentialGlow';
import { contactInfo } from '@/lib/data/hours';

const NAV_LABEL = 'font-inter text-[10px] uppercase tracking-widest mt-1 leading-none';
const GLOW_EASE = [0.25, 0.1, 0.25, 1] as const;
/** Matches saffron compact scale swell — subtle but visible on small targets. */
const GLOW_SCALE = 1.16;

const NAV_ITEMS = [
  {
    id: 'menu',
    label: 'Menu',
    icon: UtensilsCrossed,
    href: '/menu',
    ariaLabel: 'View menu',
  },
  {
    id: 'book',
    label: 'Book',
    icon: CalendarCheck,
    action: 'book' as const,
    ariaLabel: 'Book a table',
  },
  {
    id: 'call',
    label: 'Call',
    icon: Phone,
    href: `tel:${contactInfo.phone.replace(/\s/g, '')}`,
    ariaLabel: `Call us on ${contactInfo.phone}`,
  },
  {
    id: 'find-us',
    label: 'Find Us',
    icon: MapPin,
    href: '/#location',
    ariaLabel: 'Find us — open map',
  },
] as const;

interface NavGlowItemProps {
  glowing: boolean;
  active: boolean;
  label: string;
  icon: LucideIcon;
  ariaLabel: string;
  ariaCurrent?: 'page';
  href?: string;
  onClick?: () => void;
}

function NavGlowItem({
  glowing,
  active,
  label,
  icon: Icon,
  ariaLabel,
  ariaCurrent,
  href,
  onClick,
}: NavGlowItemProps) {
  const restingColor = active ? '#C4973A' : 'rgba(240, 227, 200, 0.5)';
  const glowColor = '#E8C87A';

  const content = (
    <motion.span
      className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center"
      animate={{
        scale: glowing ? GLOW_SCALE : 1,
      }}
      transition={{ duration: 0.38, ease: GLOW_EASE }}
    >
      <motion.span
        animate={{
          color: glowing ? glowColor : restingColor,
          opacity: glowing ? 1 : active ? 1 : 0.85,
        }}
        transition={{ duration: 0.38, ease: GLOW_EASE }}
      >
        <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
      </motion.span>
      <motion.span
        className={NAV_LABEL}
        animate={{
          color: glowing ? glowColor : restingColor,
          opacity: glowing ? 1 : active ? 1 : 0.85,
        }}
        transition={{ duration: 0.38, ease: GLOW_EASE }}
      >
        {label}
      </motion.span>
    </motion.span>
  );

  const className = 'flex flex-col items-center justify-center';

  if (href) {
    return (
      <Link
        href={href}
        className={className}
        aria-label={ariaLabel}
        aria-current={ariaCurrent}
      >
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={className} aria-label={ariaLabel}>
      {content}
    </button>
  );
}

export default function MobileBottomNav() {
  const { openModal } = useBooking();
  const pathname = usePathname();
  const glowIndex = useSequentialGlow(NAV_ITEMS.length);

  const isMenu = pathname === '/menu';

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
      {NAV_ITEMS.map((item, index) => (
        <NavGlowItem
          key={item.id}
          glowing={glowIndex === index}
          active={item.id === 'menu' && isMenu}
          label={item.label}
          icon={item.icon}
          ariaLabel={item.ariaLabel}
          ariaCurrent={item.id === 'menu' && isMenu ? 'page' : undefined}
          href={'href' in item ? item.href : undefined}
          onClick={'action' in item ? openModal : undefined}
        />
      ))}
    </nav>
  );
}

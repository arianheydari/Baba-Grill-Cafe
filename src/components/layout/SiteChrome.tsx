'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';

/**
 * Renders the public-site chrome (navbar, footer, booking CTA, …) everywhere
 * except the /admin area, which has its own minimal layout.
 */
export default function SiteChrome({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  if (pathname === '/admin' || pathname?.startsWith('/admin/')) return null;
  return <>{children}</>;
}

const BookingModal = dynamic(() => import('@/components/ui/BookingModal'), {
  ssr: false,
});

const FloatingBookCTA = dynamic(
  () => import('@/components/ui/FloatingBookCTA'),
  { ssr: false },
);

const MobileBottomNav = dynamic(
  () => import('@/components/layout/MobileBottomNav'),
  { ssr: false },
);

const BeeCursor = dynamic(
  () => import('@/components/ui/BeeCursor'),
  { ssr: false },
);

const NavigationCurtain = dynamic(
  () => import('@/components/ui/NavigationCurtain'),
  { ssr: false },
);

export function SiteOverlays() {
  return (
    <>
      <BookingModal />
      <FloatingBookCTA />
      <MobileBottomNav />
      <BeeCursor />
      <NavigationCurtain />
    </>
  );
}

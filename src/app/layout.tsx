import type { Viewport } from 'next';
import dynamic from 'next/dynamic';
import { buildDefaultMetadata } from '@/lib/metadata/defaults';
import {
  buildOrganizationJsonLd,
  buildRestaurantJsonLd,
  buildWebSiteJsonLd,
} from '@/lib/metadata/jsonLd';
import { THEME_COLOR } from '@/lib/metadata/site';
import {
  Cormorant_Garamond,
  Noto_Nastaliq_Urdu,
  Inter,
  Cinzel,
} from 'next/font/google';
import './globals.css';
import { BookingProvider } from '@/lib/context/BookingContext';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SiteChrome from '@/components/layout/SiteChrome';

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

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const nastaliq = Noto_Nastaliq_Urdu({
  subsets: ['arabic'],
  weight: ['400'],
  variable: '--font-nastaliq',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-inter',
  display: 'swap',
});

/** Cinzel — open Trajan Pro-style inscription serif for hero copy */
const trajan = Cinzel({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-trajan',
  display: 'swap',
});

export const metadata = buildDefaultMetadata();

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
};

const rootJsonLd = [
  buildRestaurantJsonLd(),
  buildWebSiteJsonLd(),
  buildOrganizationJsonLd(),
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${nastaliq.variable} ${inter.variable} ${trajan.variable}`}
    >
      <head>
        {rootJsonLd.map((jsonLd, index) => (
          <script
            key={index}
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(jsonLd),
            }}
          />
        ))}
      </head>
      <body className="font-inter bg-baba-black text-baba-cream antialiased">
        <BookingProvider>
          <SiteChrome>
            <Navbar />
          </SiteChrome>
          <main className="pb-20 md:pb-0">{children}</main>
          <SiteChrome>
            <Footer />
            <BookingModal />
            <FloatingBookCTA />
            <MobileBottomNav />
            <BeeCursor />
            <NavigationCurtain />
          </SiteChrome>
        </BookingProvider>
      </body>
    </html>
  );
}

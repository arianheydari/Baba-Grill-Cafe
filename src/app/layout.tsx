import type { Viewport } from 'next';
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
import SiteChrome, { SiteOverlays } from '@/components/layout/SiteChrome';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--next-font-cormorant',
  display: 'swap',
});

const nastaliq = Noto_Nastaliq_Urdu({
  subsets: ['arabic'],
  weight: ['400'],
  variable: '--next-font-nastaliq',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--next-font-inter',
  display: 'swap',
});

/** Cinzel — open Trajan Pro-style inscription serif for hero copy */
const trajan = Cinzel({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--next-font-trajan',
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
      data-scroll-behavior="smooth"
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
            <SiteOverlays />
          </SiteChrome>
        </BookingProvider>
      </body>
    </html>
  );
}

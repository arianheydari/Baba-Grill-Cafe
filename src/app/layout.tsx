import type { Metadata, Viewport } from 'next';
import dynamic from 'next/dynamic';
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

const BookingModal = dynamic(() => import('@/components/ui/BookingModal'), {
  ssr: false,
});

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

export const metadata: Metadata = {
  title: 'Baba Cafe & Grill | Persian Cuisine Manchester',
  description:
    'Authentic Persian cuisine and charcoal grill in the heart of Chorlton, Manchester. Slow-cooked khoresh, saffron kebabs and traditional Persian hospitality.',
  keywords: [
    'Persian restaurant Manchester',
    'Iranian food Chorlton',
    'kebab Manchester',
    'Baba Cafe Grill',
  ],
  openGraph: {
    title: 'Baba Cafe & Grill | Persian Cuisine Manchester',
    description:
      'Authentic Persian flavours, crafted with love in the heart of Manchester.',
    type: 'website',
    locale: 'en_GB',
    siteName: 'Baba Cafe & Grill',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80',
        width: 1200,
        height: 630,
        alt: 'Baba Cafe & Grill',
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: '#122018',
};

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
      <body className="font-inter bg-baba-black text-baba-cream antialiased">
        <BookingProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
          <BookingModal />
        </BookingProvider>
      </body>
    </html>
  );
}

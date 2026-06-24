import type { Metadata } from 'next';
import {
  LOCALE,
  OG_IMAGE,
  OG_SQUARE_IMAGE,
  SITE_NAME,
  SITE_URL,
} from './site';

export interface PageMetadataInput {
  title: string;
  description: string;
  path: `/${string}` | '/';
  absoluteTitle?: boolean;
  openGraphTitle?: string;
  openGraphDescription?: string;
}

export function buildPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  openGraphTitle = title,
  openGraphDescription = description,
}: PageMetadataInput): Metadata {
  const canonicalUrl = path === '/' ? SITE_URL : `${SITE_URL}${path}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website',
      locale: LOCALE,
      siteName: SITE_NAME,
      title: openGraphTitle,
      description: openGraphDescription,
      url: canonicalUrl,
      images: [OG_IMAGE, OG_SQUARE_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: openGraphTitle,
      description: openGraphDescription,
      images: [OG_IMAGE.url],
    },
  };
}

export const PAGE_METADATA = {
  home: {
    title: 'Baba | Authentic Persian Flavours in Manchester',
    description:
      'Experience authentic Persian flavours in Chorlton, Manchester, from saffron kebabs and slow-cooked khoresh to warm family hospitality.',
    path: '/',
    absoluteTitle: true,
    openGraphTitle: 'Baba Cafe & Grill — Persian Restaurant in Manchester',
    openGraphDescription:
      'Authentic Persian flavours, charcoal grills, slow-cooked stews, and traditional hospitality in Chorlton, Manchester.',
  },
  menu: {
    title: 'Menu',
    description:
      "Explore Baba's menu — Persian starters, charcoal grills, slow-cooked stews, saffron rice, traditional drinks and desserts.",
    path: '/menu',
    openGraphTitle: "Baba's Persian Menu in Manchester",
    openGraphDescription:
      'Browse Persian mezze, charcoal-grilled kebabs, khoresh, saffron rice, traditional drinks, and desserts at Baba in Chorlton.',
  },
  about: {
    title: 'Our Story',
    description:
      'The story behind Baba — a Persian kitchen rooted in Chorlton, Manchester. Family, tradition, and authentic Iranian cooking.',
    path: '/about',
    openGraphTitle: 'The Story Behind Baba Cafe & Grill',
    openGraphDescription:
      'Discover Baba, a Persian kitchen in Chorlton shaped by family, tradition, and authentic Iranian cooking.',
  },
  contact: {
    title: 'Contact & Location',
    description:
      'Visit Baba at 579 Barlow Moor Rd, Chorlton. Opening hours, directions, phone, and email — get in touch or book a table.',
    path: '/contact',
    openGraphTitle: 'Contact Baba Cafe & Grill in Chorlton',
    openGraphDescription:
      'Find Baba Cafe & Grill at 579 Barlow Moor Rd, Chorlton, with opening hours, directions, phone, email, and booking details.',
  },
  faq: {
    title: 'Frequently Asked Questions',
    description:
      'Answers to common questions about booking, walk-ins, opening hours, location, dietary options, group visits, takeaway and contacting Baba.',
    path: '/faq',
    openGraphTitle: 'Baba Cafe & Grill FAQs',
    openGraphDescription:
      'Find answers about booking, walk-ins, opening hours, location, dietary options, groups, takeaway, and contacting Baba in Chorlton.',
  },
  articles: {
    title: 'Articles',
    description:
      'Read guides to Persian food, Baba’s story in Chorlton, and the saffron kebabs, khoresh and dishes that shape the menu.',
    path: '/articles',
    openGraphTitle: 'Persian Food Articles from Baba Cafe & Grill',
    openGraphDescription:
      'Explore Persian food guides, Baba’s Chorlton story, and features on saffron kebabs, slow-cooked khoresh, and signature dishes.',
  },
} as const satisfies Record<string, PageMetadataInput>;

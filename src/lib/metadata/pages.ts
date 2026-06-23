import type { Metadata } from 'next';
import {
  LOCALE,
  OG_DESCRIPTION,
  OG_IMAGE,
  OG_TITLE,
  SITE_NAME,
  SITE_URL,
} from './site';

export interface PageMetadataInput {
  title: string;
  description: string;
  path: `/${string}` | '/';
}

export function buildPageMetadata({
  title,
  description,
  path,
}: PageMetadataInput): Metadata {
  const canonicalUrl = path === '/' ? SITE_URL : `${SITE_URL}${path}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website',
      locale: LOCALE,
      siteName: SITE_NAME,
      title: OG_TITLE,
      description: OG_DESCRIPTION,
      url: canonicalUrl,
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: OG_TITLE,
      description: OG_DESCRIPTION,
      images: [OG_IMAGE.url],
    },
  };
}

export const PAGE_METADATA = {
  menu: {
    title: 'Menu',
    description:
      "Explore Baba's menu — Persian starters, charcoal grills, slow-cooked stews, saffron rice, traditional drinks and desserts.",
    path: '/menu',
  },
  about: {
    title: 'Our Story',
    description:
      'The story behind Baba — a Persian kitchen rooted in Chorlton, Manchester. Family, tradition, and authentic Iranian cooking.',
    path: '/about',
  },
  contact: {
    title: 'Contact & Location',
    description:
      'Visit Baba at 579 Barlow Moor Rd, Chorlton. Opening hours, directions, phone, and email — get in touch or book a table.',
    path: '/contact',
  },
} as const satisfies Record<string, PageMetadataInput>;

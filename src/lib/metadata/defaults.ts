import type { Metadata } from 'next';
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  KEYWORDS,
  LOCALE,
  OG_DESCRIPTION,
  OG_IMAGE,
  OG_SQUARE_IMAGE,
  OG_TITLE,
  SITE_NAME,
  SITE_URL,
  TITLE_TEMPLATE,
} from './site';

export function buildDefaultMetadata(): Metadata {
  const googleVerification = process.env.GOOGLE_SITE_VERIFICATION;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: DEFAULT_TITLE,
      template: TITLE_TEMPLATE,
    },
    description: DEFAULT_DESCRIPTION,
    keywords: [...KEYWORDS],
    authors: [{ name: SITE_NAME }],
    creator: SITE_NAME,
    openGraph: {
      type: 'website',
      locale: LOCALE,
      siteName: SITE_NAME,
      title: OG_TITLE,
      description: OG_DESCRIPTION,
      url: SITE_URL,
      images: [OG_IMAGE, OG_SQUARE_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: OG_TITLE,
      description: OG_DESCRIPTION,
      images: [OG_IMAGE.url],
    },
    ...(googleVerification
      ? {
          verification: {
            google: googleVerification,
          },
        }
      : {}),
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: SITE_URL,
    },
  };
}

export const SITE_NAME = 'Baba Cafe & Grill';

function normalizeSiteUrl(value: string): string {
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;

  return withProtocol.replace(/\/+$/, '');
}

export const SITE_URL = normalizeSiteUrl(
  process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
);

export const DEFAULT_TITLE = 'Baba | Authentic Persian Flavours in Manchester';

export const TITLE_TEMPLATE = '%s | Baba Cafe & Grill';

export const DEFAULT_DESCRIPTION =
  'Experience authentic Persian flavours crafted with love in the heart of Manchester. Slow-cooked khoresh, saffron kebabs, and traditional hospitality at Baba in Chorlton. Book your table today.';

export const OG_TITLE = 'Baba — Authentic Persian Flavours';

export const OG_DESCRIPTION =
  'Crafted with love in the heart of Manchester. Explore our story, menu, and book your table.';

export const KEYWORDS = [
  'Persian restaurant Manchester',
  'Iranian food Chorlton',
  'authentic Persian food',
  'Baba Manchester',
  'Persian cuisine',
  'kebab Manchester',
  'book a table Manchester',
] as const;

export const OG_IMAGE = {
  url: '/og/og-default.webp',
  width: 1200,
  height: 630,
  alt: 'Baba Cafe & Grill — Authentic Persian flavours crafted with love in the heart of Manchester',
} as const;

export const OG_SQUARE_IMAGE = {
  url: '/og/og-square.webp',
  width: 1200,
  height: 1200,
  alt: OG_IMAGE.alt,
} as const;

export const LOCALE = 'en_GB';

export const THEME_COLOR = '#122018';

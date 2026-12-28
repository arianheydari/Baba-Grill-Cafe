import { contactInfo, hours, januaryClosure, type HoursRow } from '@/lib/data/hours';
import type { Article } from '@/lib/data/articles';
import type { FaqItem } from '@/lib/data/faq';
import type { MenuCategory, MenuItem } from '@/lib/data/menu';
import { OG_IMAGE, SITE_NAME, SITE_URL } from './site';

/** Chorlton-cum-Hardy — Baba Restaurant on Google Maps */
const GEO = {
  latitude: 53.4419955,
  longitude: -2.2770233,
} as const;

type JsonLd = Record<string, unknown>;

const DAY_MAP: Record<number, string> = {
  0: 'Sunday',
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
};

function parseHoursRange(hoursText: string): { opens: string; closes: string } {
  const normalized = hoursText
    .replace(/\u2013/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  const [opensRaw, closesRaw] = normalized.split('-').map((part) => part.trim());

  const to24h = (value: string): string => {
    const match = value.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
    if (!match) return '11:00';

    let hour = Number.parseInt(match[1], 10);
    const minutes = match[2] ?? '00';
    const meridiem = match[3]?.toLowerCase();

    if (meridiem === 'pm' && hour < 12) hour += 12;
    if (meridiem === 'am' && hour === 12) hour = 0;

    return `${String(hour).padStart(2, '0')}:${minutes}`;
  };

  return {
    opens: to24h(opensRaw),
    closes: to24h(closesRaw),
  };
}

function buildOpeningHoursSpecification(row: HoursRow) {
  const { opens, closes } = parseHoursRange(row.hours);

  return row.days.map((dayIndex) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: `https://schema.org/${DAY_MAP[dayIndex]}`,
    opens,
    closes,
  }));
}

export function buildRestaurantJsonLd() {
  const imageUrl = new URL(OG_IMAGE.url, SITE_URL).toString();

  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': `${SITE_URL}/#restaurant`,
    name: SITE_NAME,
    url: SITE_URL,
    image: imageUrl,
    telephone: contactInfo.phone,
    email: contactInfo.email,
    servesCuisine: ['Persian', 'Iranian'],
    priceRange: '££',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '579 Barlow Moor Rd, Chorlton-cum-Hardy',
      addressLocality: 'Manchester',
      postalCode: 'M21 8AE',
      addressCountry: 'GB',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: GEO.latitude,
      longitude: GEO.longitude,
    },
    openingHoursSpecification: hours.flatMap(buildOpeningHoursSpecification),
    specialOpeningHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      validFrom: januaryClosure.from,
      validThrough: januaryClosure.through,
      opens: '00:00',
      closes: '00:00',
    },
    sameAs: [contactInfo.instagramUrl],
  };
}

export function buildWebSiteJsonLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    publisher: {
      '@id': `${SITE_URL}/#restaurant`,
    },
  };
}

export function buildOrganizationJsonLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: new URL('/icon.png', SITE_URL).toString(),
    sameAs: [contactInfo.instagramUrl],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: contactInfo.phone,
      email: contactInfo.email,
      contactType: 'customer service',
      areaServed: 'GB',
      availableLanguage: ['English'],
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: new URL(item.path, SITE_URL).toString(),
    })),
  };
}

export function buildFaqJsonLd(items: FaqItem[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

function parsePrice(item: MenuItem): string | undefined {
  const match = item.price.match(/\d+(?:\.\d{1,2})?/);
  return match?.[0];
}

export function buildMenuJsonLd(categories: MenuCategory[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    '@id': `${SITE_URL}/menu#menu`,
    name: `${SITE_NAME} Menu`,
    url: `${SITE_URL}/menu`,
    inLanguage: 'en-GB',
    hasMenuSection: categories.map((category) => ({
      '@type': 'MenuSection',
      '@id': `${SITE_URL}/menu#${category.id}`,
      name: category.name,
      hasMenuItem: category.items.map((item) => {
        const price = parsePrice(item);

        return {
          '@type': 'MenuItem',
          '@id': `${SITE_URL}/menu#${item.id}`,
          name: item.name,
          description: item.description,
          ...(price
            ? {
                offers: {
                  '@type': 'Offer',
                  price,
                  priceCurrency: 'GBP',
                },
              }
            : {}),
        };
      }),
    })),
  };
}

export function buildArticleJsonLd(article: Article): JsonLd {
  const articleUrl = `${SITE_URL}/articles/${article.slug}`;
  const imageUrl = new URL(OG_IMAGE.url, SITE_URL).toString();

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    image: imageUrl,
    datePublished: article.publishedDate,
    dateModified: article.lastModified,
    mainEntityOfPage: articleUrl,
    author: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
  };
}

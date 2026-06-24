import { contactInfo, hours, type HoursRow } from '@/lib/data/hours';
import { OG_IMAGE, SITE_NAME, SITE_URL } from './site';

/** Chorlton-cum-Hardy — Baba Restaurant on Google Maps */
const GEO = {
  latitude: 53.4419955,
  longitude: -2.2770233,
} as const;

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
    if (!match) return '08:00';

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
    sameAs: [contactInfo.instagramUrl],
  };
}

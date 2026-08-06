import { BOOKINGS_PHONE_ONLY } from '@/lib/booking/mode';
import { contactInfo, hours } from './hours';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const hoursSummary = hours
  .map((row) => `${row.label}: ${row.hours}`)
  .join('; ');

export const faqs: FaqItem[] = [
  {
    id: 'book-table',
    question: 'Do I need to book a table at Baba Cafe & Grill?',
    // Phone-only while the client's email is down — see RESTORE_ONLINE_BOOKING.md.
    answer: BOOKINGS_PHONE_ONLY
      ? `Booking is recommended, especially for evenings, weekends, and group visits. Online booking is temporarily unavailable, so please call the restaurant on ${contactInfo.phone} and our team will arrange your table.`
      : 'Booking is recommended, especially for evenings, weekends, and group visits. You can reserve a table through the booking button on the website, or contact the restaurant directly by phone or email.',
  },
  {
    id: 'walk-ins',
    question: 'Do you accept walk-ins?',
    answer:
      'Walk-ins are welcome when tables are available. At busier times, booking ahead is the best way to avoid waiting and make sure we can prepare a table for your party.',
  },
  {
    id: 'opening-hours',
    question: "What are Baba Cafe & Grill's opening hours?",
    answer: `Current opening hours are ${hoursSummary}. Hours can change around holidays or special occasions, so please contact the restaurant before travelling if you need confirmation.`,
  },
  {
    id: 'location',
    question: 'Where is Baba Cafe & Grill located?',
    answer: `Baba Cafe & Grill is located at ${contactInfo.address}, in Chorlton-cum-Hardy, Manchester. You can find directions through the map on the contact page or by searching for Baba Restaurant on Google Maps.`,
  },
  {
    id: 'halal',
    question: 'Is the food at Baba Cafe & Grill halal?',
    answer:
      'Please contact the restaurant before visiting if halal status is important for your meal. The team can confirm the latest supplier and preparation details for specific dishes.',
  },
  {
    id: 'dietary-options',
    question: 'Do you offer vegetarian or gluten-free options?',
    answer:
      'The menu includes vegetarian and gluten-free labelled dishes where available. If you have an allergy, intolerance, or strict dietary requirement, please speak to the team before ordering so they can guide you through suitable options.',
  },
  {
    id: 'first-visit',
    question: 'What should I order on my first visit?',
    answer:
      'First-time guests often start with mezze for the table, then choose a charcoal-grilled kebab, a slow-cooked khoresh, or saffron rice dishes to share. The menu page is the best place to explore current dishes before visiting.',
  },
  {
    id: 'takeaway-delivery',
    question: 'Do you offer takeaway or delivery?',
    answer:
      'Please contact Baba directly to confirm the latest takeaway or delivery options. Availability may depend on the day, time, menu item, and how busy the kitchen is.',
  },
  {
    id: 'groups-private-events',
    question: 'Can I book for a large group or private event?',
    answer:
      'For larger groups or private event enquiries, contact the restaurant with your preferred date, time, party size, and any dietary needs. The team can confirm what is possible and recommend the best booking arrangement.',
  },
  {
    id: 'contact',
    question: 'How can I contact the restaurant?',
    answer: `You can call Baba on ${contactInfo.phone}, email ${contactInfo.email}, visit the contact page for directions, or message the restaurant through the public Instagram profile when available.`,
  },
];

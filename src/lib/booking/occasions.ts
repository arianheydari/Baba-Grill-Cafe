export const BOOKING_OCCASIONS = [
  { id: 'birthday', label: 'Birthday', emoji: '🎂' },
  { id: 'anniversary', label: 'Anniversary', emoji: '🥂' },
  { id: 'business', label: 'Business Lunch', emoji: '' },
  { id: 'other', label: 'Other', emoji: '' },
] as const;

export type BookingOccasionId = (typeof BOOKING_OCCASIONS)[number]['id'];

const occasionLabelById = Object.fromEntries(
  BOOKING_OCCASIONS.map(({ id, label }) => [id, label]),
) as Record<BookingOccasionId, string>;

export function getOccasionLabels(ids: string[]): string[] {
  return ids
    .map((id) => occasionLabelById[id as BookingOccasionId])
    .filter(Boolean);
}

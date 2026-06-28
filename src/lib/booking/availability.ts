export interface DateAvailabilityRule {
  date: string;
  notice: string;
  /** Last bookable slot (24h HH:mm). Later slots are unavailable. */
  lastBookableTime: string;
}

export const BOOKING_AVAILABILITY_RULES: readonly DateAvailabilityRule[] = [
  {
    date: '2026-07-03',
    notice:
      'Friday 3 July — we are fully booked from 5:00 pm onwards. Reservations are available before 5:00 pm only.',
    lastBookableTime: '16:30',
  },
];

const rulesByDate = new Map(
  BOOKING_AVAILABILITY_RULES.map((rule) => [rule.date, rule]),
);

export function getAvailabilityNotesForMonth(
  year: number,
  month: number,
): string[] {
  return BOOKING_AVAILABILITY_RULES.filter(({ date }) => {
    const [y, m] = date.split('-').map(Number);
    return y === year && m - 1 === month;
  }).map(({ notice }) => notice);
}

export function getAvailabilityRule(
  date: string,
): DateAvailabilityRule | undefined {
  return rulesByDate.get(date);
}

export function filterBookableTimeSlots(
  date: string,
  slots: readonly string[],
): string[] {
  const rule = getAvailabilityRule(date);
  if (!rule) return [...slots];
  return slots.filter((slot) => slot <= rule.lastBookableTime);
}

export function isBookableTime(date: string, time: string): boolean {
  const rule = getAvailabilityRule(date);
  if (!rule) return true;
  return time <= rule.lastBookableTime;
}

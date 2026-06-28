import {
  getBookingSlotsForDate,
  isWithinBookingSchedule,
} from '@/lib/booking/slots';

export type DateAvailabilityStatus = 'normal' | 'limited' | 'closed';

export type DateAvailabilityRule =
  | {
      date: string;
      status: 'limited';
      notice: string;
      /** Last bookable slot (24h HH:mm). Later slots are unavailable. */
      lastBookableTime: string;
    }
  | {
      date: string;
      status: 'closed';
      notice: string;
    };

export const BOOKING_AVAILABILITY_RULES: readonly DateAvailabilityRule[] = [
  {
    date: '2026-07-03',
    status: 'limited',
    notice:
      'Friday 3 July — we are fully booked from 5:00 pm onwards. Reservations are available before 5:00 pm only.',
    lastBookableTime: '16:30',
  },
  // Fully closed days — add with status: 'closed':
  // { date: '2026-12-25', status: 'closed', notice: 'We are closed on Christmas Day.' },
];

const rulesByDate = new Map(
  BOOKING_AVAILABILITY_RULES.map((rule) => [rule.date, rule]),
);

export function getAvailabilityRule(
  date: string,
): DateAvailabilityRule | undefined {
  return rulesByDate.get(date);
}

export function getDateAvailabilityStatus(
  dateStr: string,
): DateAvailabilityStatus {
  const rule = getAvailabilityRule(dateStr);
  if (rule?.status === 'closed') return 'closed';

  const bookable = getBookableSlotsForDate(dateStr);
  if (bookable.length === 0) return 'closed';

  const fullSchedule = getBookingSlotsForDate(dateStr);
  if (
    rule?.status === 'limited' ||
    bookable.length < fullSchedule.length
  ) {
    return 'limited';
  }

  return 'normal';
}

export function getAvailabilityNotice(dateStr: string): string | null {
  const rule = getAvailabilityRule(dateStr);
  if (rule?.notice) return rule.notice;
  if (getDateAvailabilityStatus(dateStr) === 'closed') {
    return 'No reservations are available for this date.';
  }
  return null;
}

export interface MonthAvailabilityNote {
  date: string;
  notice: string;
  status: 'limited' | 'closed';
}

export function getAvailabilityNotesForMonth(
  year: number,
  month: number,
): MonthAvailabilityNote[] {
  return BOOKING_AVAILABILITY_RULES.filter(({ date }) => {
    const [y, m] = date.split('-').map(Number);
    return y === year && m - 1 === month;
  }).map((rule) => ({
    date: rule.date,
    notice: rule.notice,
    status: rule.status,
  }));
}

export function filterBookableTimeSlots(
  date: string,
  slots: readonly string[],
): string[] {
  const rule = getAvailabilityRule(date);
  if (rule?.status === 'closed') return [];
  if (rule?.status === 'limited') {
    return slots.filter((slot) => slot <= rule.lastBookableTime);
  }
  return [...slots];
}

export function getBookableSlotsForDate(date: string): string[] {
  return filterBookableTimeSlots(date, getBookingSlotsForDate(date));
}

export function isBookableTime(date: string, time: string): boolean {
  if (!date || !isWithinBookingSchedule(date, time)) return false;
  const rule = getAvailabilityRule(date);
  if (rule?.status === 'closed') return false;
  if (rule?.status === 'limited') return time <= rule.lastBookableTime;
  return true;
}

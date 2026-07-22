import {
  getBookingSlotsForDate,
  isSameCalendarDate,
  isSlotTimeInPast,
} from '@/lib/booking/slots';

/**
 * Computed display status for a date.
 * - `closed`  — fully booked: an admin `closed` rule or genuinely no slots.
 * - `ended`   — today only: the booking window has passed (all of today's
 *               remaining slots are in the past). Not a capacity issue.
 */
export type DateAvailabilityStatus = 'normal' | 'limited' | 'closed' | 'ended';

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

export type AvailabilityRules = readonly DateAvailabilityRule[];

export const AVAILABILITY_NOTICE_MAX_LENGTH = 300;

const RULE_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const RULE_TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function isValidDateString(dateStr: string): boolean {
  if (!RULE_DATE_RE.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return (
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d
  );
}

/**
 * Validate an untrusted value (API payload, stored JSON) into a clean rules
 * list. Returns null when the shape is invalid. Duplicate dates keep the last
 * entry; results are sorted by date.
 */
export function parseAvailabilityRules(
  input: unknown,
): DateAvailabilityRule[] | null {
  if (!Array.isArray(input)) return null;

  const byDate = new Map<string, DateAvailabilityRule>();

  for (const item of input) {
    if (!item || typeof item !== 'object') return null;
    const raw = item as Record<string, unknown>;

    const date = typeof raw.date === 'string' ? raw.date.trim() : '';
    const notice = typeof raw.notice === 'string' ? raw.notice.trim() : '';

    if (!isValidDateString(date)) return null;
    if (!notice || notice.length > AVAILABILITY_NOTICE_MAX_LENGTH) return null;

    if (raw.status === 'closed') {
      byDate.set(date, { date, status: 'closed', notice });
    } else if (raw.status === 'limited') {
      const lastBookableTime =
        typeof raw.lastBookableTime === 'string'
          ? raw.lastBookableTime.trim()
          : '';
      if (!RULE_TIME_RE.test(lastBookableTime)) return null;
      byDate.set(date, { date, status: 'limited', notice, lastBookableTime });
    } else {
      return null;
    }
  }

  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export function getAvailabilityRule(
  rules: AvailabilityRules,
  date: string,
): DateAvailabilityRule | undefined {
  return rules.find((rule) => rule.date === date);
}

function filterPastSlotsForToday(
  date: string,
  slots: readonly string[],
  now: Date,
): string[] {
  if (!isSameCalendarDate(date, now)) return [...slots];
  return slots.filter((slot) => !isSlotTimeInPast(date, slot, now));
}

export function filterBookableTimeSlots(
  rules: AvailabilityRules,
  date: string,
  slots: readonly string[],
): string[] {
  const rule = getAvailabilityRule(rules, date);
  if (rule?.status === 'closed') return [];
  if (rule?.status === 'limited') {
    return slots.filter((slot) => slot <= rule.lastBookableTime);
  }
  return [...slots];
}

export function getBookableSlotsForDate(
  rules: AvailabilityRules,
  date: string,
  now: Date = new Date(),
): string[] {
  const slots = filterBookableTimeSlots(
    rules,
    date,
    getBookingSlotsForDate(date),
  );
  return filterPastSlotsForToday(date, slots, now);
}

export function getDateAvailabilityStatus(
  rules: AvailabilityRules,
  dateStr: string,
  now: Date = new Date(),
): DateAvailabilityStatus {
  const rule = getAvailabilityRule(rules, dateStr);
  if (rule?.status === 'closed') return 'closed';

  const fullSchedule = getBookingSlotsForDate(dateStr);
  const bookable = getBookableSlotsForDate(rules, dateStr, now);
  if (bookable.length === 0) {
    // No slots left. If the day still had bookable slots before the
    // past-time filter, the booking window has simply ended for today —
    // that's "closed for the day", not "fully booked".
    const slotsIgnoringTime = filterBookableTimeSlots(rules, dateStr, fullSchedule);
    if (isSameCalendarDate(dateStr, now) && slotsIgnoringTime.length > 0) {
      return 'ended';
    }
    return 'closed';
  }

  if (
    rule?.status === 'limited' ||
    bookable.length < fullSchedule.length
  ) {
    return 'limited';
  }

  return 'normal';
}

export function getAvailabilityNotice(
  rules: AvailabilityRules,
  dateStr: string,
  now: Date = new Date(),
): string | null {
  const rule = getAvailabilityRule(rules, dateStr);
  if (rule?.notice) return rule.notice;
  const status = getDateAvailabilityStatus(rules, dateStr, now);
  if (status === 'ended') {
    return 'Bookings for today have closed. Please choose another date.';
  }
  if (status === 'closed') {
    if (isSameCalendarDate(dateStr, now)) {
      return 'No more reservations are available for today.';
    }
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
  rules: AvailabilityRules,
  year: number,
  month: number,
): MonthAvailabilityNote[] {
  return rules
    .filter(({ date }) => {
      const [y, m] = date.split('-').map(Number);
      return y === year && m - 1 === month;
    })
    .map((rule) => ({
      date: rule.date,
      notice: rule.notice,
      status: rule.status,
    }));
}

export function isBookableTime(
  rules: AvailabilityRules,
  date: string,
  time: string,
  now: Date = new Date(),
): boolean {
  return getBookableSlotsForDate(rules, date, now).includes(time);
}

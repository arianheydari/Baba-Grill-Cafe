import {
  isBookableTime,
  type AvailabilityRules,
} from '@/lib/booking/availability';
import { BOOKING_OCCASIONS } from '@/lib/booking/occasions';
import type { BookingClientPayload } from '@/lib/booking/types';

const VALID_OCCASION_IDS = new Set<string>(
  BOOKING_OCCASIONS.map(({ id }) => id),
);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

export type BookingValidationResult =
  | { ok: true; data: BookingClientPayload }
  | { ok: false; error: string };

function parseDateOnly(dateStr: string): Date | null {
  if (!DATE_RE.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return null;
  }
  return date;
}

export function validateBookingPayload(
  body: unknown,
  availabilityRules: AvailabilityRules,
): BookingValidationResult {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid request body' };
  }

  const raw = body as Record<string, unknown>;

  if (typeof raw.website === 'string' && raw.website.trim()) {
    return { ok: false, error: 'Invalid submission' };
  }

  const date = typeof raw.date === 'string' ? raw.date.trim() : '';
  const time = typeof raw.time === 'string' ? raw.time.trim() : '';
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const email =
    typeof raw.email === 'string' ? raw.email.trim().toLowerCase() : '';
  const phone = typeof raw.phone === 'string' ? raw.phone.trim() : '';
  const notes = typeof raw.notes === 'string' ? raw.notes.trim() : '';
  const partySize =
    typeof raw.partySize === 'number' ? raw.partySize : Number(raw.partySize);

  if (!date || !parseDateOnly(date)) {
    return { ok: false, error: 'A valid date is required' };
  }

  const bookingDate = parseDateOnly(date)!;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (bookingDate < today) {
    return { ok: false, error: 'Date cannot be in the past' };
  }

  if (!time || !TIME_RE.test(time)) {
    return { ok: false, error: 'A valid time is required' };
  }

  if (!isBookableTime(availabilityRules, date, time, new Date())) {
    return {
      ok: false,
      error: 'That time is no longer available on the selected date',
    };
  }

  if (!Number.isInteger(partySize) || partySize < 1 || partySize > 12) {
    return { ok: false, error: 'Party size must be between 1 and 12' };
  }

  if (!name || name.length > 120) {
    return { ok: false, error: 'Name is required' };
  }

  if (!email || !EMAIL_RE.test(email) || email.length > 254) {
    return { ok: false, error: 'A valid email is required' };
  }

  if (!phone || phone.length > 30) {
    return { ok: false, error: 'Phone number is required' };
  }

  if (notes.length > 2000) {
    return { ok: false, error: 'Notes are too long' };
  }

  let occasions: string[] = [];
  if (raw.occasions !== undefined) {
    if (!Array.isArray(raw.occasions)) {
      return { ok: false, error: 'Invalid occasions' };
    }
    occasions = raw.occasions.filter(
      (id): id is string =>
        typeof id === 'string' && VALID_OCCASION_IDS.has(id),
    );
  }

  return {
    ok: true,
    data: {
      date,
      time,
      partySize,
      occasions,
      name,
      email,
      phone,
      notes,
    },
  };
}

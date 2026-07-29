/**
 * Booking slot schedule — aligned with opening hours in `src/lib/data/hours.ts`.
 * Last bookable slot is always 30 minutes before close.
 */

export const BOOKING_FIRST_SLOT = '11:30';
export const BOOKING_SLOT_INTERVAL_MINUTES = 30;

/** Door close by JS day index (0 = Sunday). */
const CLOSE_TIME_BY_DAY: Record<number, string> = {
  0: '23:00', // Sunday
  1: '22:30', // Monday
  2: '22:30',
  3: '22:30',
  4: '22:30',
  5: '23:00', // Friday
  6: '23:00', // Saturday
};

export type TimeSlotGroupId = 'morning' | 'afternoon' | 'evening';

export interface TimeSlotGroup {
  id: TimeSlotGroupId;
  label: string;
  slots: string[];
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function parseDateOnly(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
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

export function isSameCalendarDate(
  dateStr: string,
  reference: Date = new Date(),
): boolean {
  const parsed = parseDateOnly(dateStr);
  if (!parsed) return false;
  return (
    parsed.getFullYear() === reference.getFullYear() &&
    parsed.getMonth() === reference.getMonth() &&
    parsed.getDate() === reference.getDate()
  );
}

export function getCurrentMinutesOfDay(now: Date = new Date()): number {
  return now.getHours() * 60 + now.getMinutes();
}

export function isSlotTimeInPast(
  dateStr: string,
  slot: string,
  now: Date = new Date(),
): boolean {
  if (!isSameCalendarDate(dateStr, now)) return false;
  return timeToMinutes(slot) <= getCurrentMinutesOfDay(now);
}

export function getCloseTimeForDate(dateStr: string): string | null {
  const date = parseDateOnly(dateStr);
  if (!date) return null;
  return CLOSE_TIME_BY_DAY[date.getDay()];
}

export function getLastBookableTimeForDate(dateStr: string): string | null {
  const close = getCloseTimeForDate(dateStr);
  if (!close) return null;
  return minutesToTime(
    timeToMinutes(close) - BOOKING_SLOT_INTERVAL_MINUTES,
  );
}

export function getBookingSlotsForDate(dateStr: string): string[] {
  if (!dateStr) return [];

  const lastBookable = getLastBookableTimeForDate(dateStr);
  if (!lastBookable) return [];

  const slots: string[] = [];
  let current = timeToMinutes(BOOKING_FIRST_SLOT);
  const end = timeToMinutes(lastBookable);

  while (current <= end) {
    slots.push(minutesToTime(current));
    current += BOOKING_SLOT_INTERVAL_MINUTES;
  }

  return slots;
}

export function isWithinBookingSchedule(date: string, time: string): boolean {
  return getBookingSlotsForDate(date).includes(time);
}

const MORNING_END_MINUTES = 12 * 60;
const AFTERNOON_END_MINUTES = 17 * 60;

function slotGroupId(slot: string): TimeSlotGroupId {
  const minutes = timeToMinutes(slot);
  if (minutes < MORNING_END_MINUTES) return 'morning';
  if (minutes < AFTERNOON_END_MINUTES) return 'afternoon';
  return 'evening';
}

const GROUP_LABELS: Record<TimeSlotGroupId, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
};

const GROUP_ORDER: TimeSlotGroupId[] = ['morning', 'afternoon', 'evening'];

export function groupBookingSlots(slots: readonly string[]): TimeSlotGroup[] {
  const grouped = new Map<TimeSlotGroupId, string[]>(
    GROUP_ORDER.map((id) => [id, []]),
  );

  for (const slot of slots) {
    grouped.get(slotGroupId(slot))!.push(slot);
  }

  return GROUP_ORDER.flatMap((id) => {
    const groupSlots = grouped.get(id)!;
    if (groupSlots.length === 0) return [];
    return [{ id, label: GROUP_LABELS[id], slots: groupSlots }];
  });
}

export function findGroupForTime(
  groups: readonly TimeSlotGroup[],
  time: string,
): TimeSlotGroupId | null {
  return groups.find((group) => group.slots.includes(time))?.id ?? null;
}

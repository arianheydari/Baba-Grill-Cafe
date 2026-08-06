/**
 * Booking mode switch — TEMPORARY.
 *
 * The restaurant's email is down on their side, so the n8n workflow's booking
 * notifications never reach them. Rather than accept reservations nobody sees,
 * the site takes bookings by phone until their email is restored.
 *
 * To restore online booking: set this to `false`. Every phone-only behaviour
 * reads from this constant, so nothing else needs editing.
 *
 * See RESTORE_ONLINE_BOOKING.md in the project root for the full checklist.
 */
// Explicitly typed `boolean` (not the literal `true`) so TypeScript doesn't
// treat the online-booking branches as dead code while the flag is on.
export const BOOKINGS_PHONE_ONLY: boolean = true;

/** Guest-facing explanation shown wherever online booking is unavailable. */
export const PHONE_ONLY_NOTICE =
  'Our online booking is temporarily unavailable. Please give us a call and our team will arrange your table.';

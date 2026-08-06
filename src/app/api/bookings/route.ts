import type { DateAvailabilityRule } from '@/lib/booking/availability';
import { getAvailabilityRules } from '@/lib/booking/availabilityStore';
import { BOOKINGS_PHONE_ONLY } from '@/lib/booking/mode';
import { buildN8nPayload, forwardBookingToN8n } from '@/lib/booking/n8n';
import { validateBookingPayload } from '@/lib/booking/validateBooking';
import { contactInfo } from '@/lib/data/hours';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  // Bookings are taken by phone while the client's email is down. Refuse before
  // anything else, so a stale tab, cached page or bot can't file a reservation
  // nobody would ever see. See RESTORE_ONLINE_BOOKING.md.
  if (BOOKINGS_PHONE_ONLY) {
    return NextResponse.json(
      {
        error: `Online booking is temporarily unavailable. Please call us on ${contactInfo.phone} to reserve a table.`,
      },
      { status: 503 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  // Fail open on storage errors: better to accept a booking the team must
  // follow up on than to block every reservation.
  let availabilityRules: DateAvailabilityRule[] = [];
  try {
    availabilityRules = await getAvailabilityRules();
  } catch (err) {
    console.error('[booking] Failed to load availability rules:', err);
  }

  const result = validateBookingPayload(body, availabilityRules);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const n8nPayload = buildN8nPayload(result.data);
  const forwarded = await forwardBookingToN8n(n8nPayload);

  if (!forwarded.ok) {
    console.error('[booking] Forward failed:', forwarded.reason, forwarded.status ?? '');
    return NextResponse.json(
      {
        error:
          'We could not submit your reservation right now. Please call us or email us directly.',
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}

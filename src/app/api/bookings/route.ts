import { buildN8nPayload, forwardBookingToN8n } from '@/lib/booking/n8n';
import { validateBookingPayload } from '@/lib/booking/validateBooking';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const result = validateBookingPayload(body);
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

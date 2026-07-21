import { NextResponse } from 'next/server';
import { getAvailabilityRules } from '@/lib/booking/availabilityStore';

export const dynamic = 'force-dynamic';

/** Public read-only endpoint the booking modal uses to load availability rules. */
export async function GET() {
  try {
    const rules = await getAvailabilityRules();
    return NextResponse.json({ rules });
  } catch (err) {
    // Fail open: an unreachable store should not block the booking flow.
    console.error('[availability] Failed to load rules:', err);
    return NextResponse.json({ rules: [] });
  }
}

import { NextResponse } from 'next/server';
import { parseAvailabilityRules } from '@/lib/booking/availability';
import {
  getAvailabilityRules,
  saveAvailabilityRules,
} from '@/lib/booking/availabilityStore';

export const dynamic = 'force-dynamic';

const STORE_ERROR =
  'Could not reach the availability storage. Please try again.';

export async function GET() {
  try {
    const rules = await getAvailabilityRules();
    return NextResponse.json({ rules });
  } catch (err) {
    console.error('[admin] Failed to load availability rules:', err);
    return NextResponse.json({ error: STORE_ERROR }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const rules = parseAvailabilityRules(
    (body as Record<string, unknown> | null)?.rules,
  );
  if (rules === null) {
    return NextResponse.json(
      { error: 'Invalid availability rules.' },
      { status: 400 },
    );
  }

  try {
    await saveAvailabilityRules(rules);
    return NextResponse.json({ rules });
  } catch (err) {
    console.error('[admin] Failed to save availability rules:', err);
    return NextResponse.json({ error: STORE_ERROR }, { status: 500 });
  }
}

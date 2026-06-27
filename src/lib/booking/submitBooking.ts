import type { BookingClientPayload } from '@/lib/booking/types';

export class BookingSubmitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BookingSubmitError';
  }
}

export async function submitBooking(payload: BookingClientPayload): Promise<void> {
  const response = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (response.ok) return;

  let message = 'Something went wrong. Please try again or contact us directly.';
  try {
    const body = (await response.json()) as { error?: string };
    if (body.error) message = body.error;
  } catch {
    // use default message
  }

  throw new BookingSubmitError(message);
}

import { readServerEnv } from '@/lib/booking/env';
import { getOccasionLabels } from '@/lib/booking/occasions';
import type { BookingClientPayload, BookingN8nPayload } from '@/lib/booking/types';

export const N8N_WEBHOOK_SECRET_HEADER = 'X-Webhook-Secret';

export function getN8nWebhookUrl(): string | undefined {
  const vercelEnv = process.env.VERCEL_ENV;

  if (vercelEnv === 'production') {
    return readServerEnv('N8N_WEBHOOK_URL');
  }

  return readServerEnv('N8N_WEBHOOK_TEST_URL') ?? readServerEnv('N8N_WEBHOOK_URL');
}

function formatDateDisplay(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function buildN8nPayload(data: BookingClientPayload): BookingN8nPayload {
  return {
    date: data.date,
    time: data.time,
    dateFormatted: formatDateDisplay(data.date),
    partySize: data.partySize,
    partySizeLabel: data.partySize >= 12 ? '12+' : String(data.partySize),
    occasions: data.occasions,
    occasionLabels: getOccasionLabels(data.occasions),
    name: data.name,
    email: data.email,
    phone: data.phone,
    notes: data.notes,
    submittedAt: new Date().toISOString(),
    source: 'baba-website-booking-modal',
  };
}

export async function forwardBookingToN8n(
  payload: BookingN8nPayload,
): Promise<{ ok: true } | { ok: false; status?: number }> {
  const webhookUrl = getN8nWebhookUrl();
  const secret = readServerEnv('N8N_WEBHOOK_SECRET');

  if (!webhookUrl) {
    console.error('[booking] Missing N8N webhook URL for current environment');
    return { ok: false };
  }

  if (!secret) {
    console.error('[booking] N8N_WEBHOOK_SECRET is not configured');
    return { ok: false };
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    [N8N_WEBHOOK_SECRET_HEADER]: secret,
  };

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error(
        '[booking] n8n webhook failed:',
        response.status,
        await response.text().catch(() => ''),
      );
      return { ok: false, status: response.status };
    }

    return { ok: true };
  } catch (error) {
    console.error('[booking] n8n webhook request error:', error);
    return { ok: false };
  }
}

import { readServerEnv } from '@/lib/booking/env';
import { getOccasionLabels } from '@/lib/booking/occasions';
import type { BookingClientPayload, BookingN8nPayload } from '@/lib/booking/types';

export const DEFAULT_N8N_WEBHOOK_SECRET_HEADER = 'X-Webhook-Secret';

export type N8nForwardFailureReason =
  | 'missing_webhook_url'
  | 'missing_secret'
  | 'n8n_rejected'
  | 'network_error';

export function getN8nWebhookSecretHeader(): string {
  return readServerEnv('N8N_WEBHOOK_SECRET_HEADER') ?? DEFAULT_N8N_WEBHOOK_SECRET_HEADER;
}

/** Production prefers N8N_WEBHOOK_URL; preview/local prefer N8N_WEBHOOK_TEST_URL. */
export function getN8nWebhookUrl(): string | undefined {
  const productionUrl = readServerEnv('N8N_WEBHOOK_URL');
  const testUrl = readServerEnv('N8N_WEBHOOK_TEST_URL');
  const vercelEnv = process.env.VERCEL_ENV;

  if (vercelEnv === 'production') {
    if (productionUrl) return productionUrl;
    if (testUrl) {
      console.warn(
        '[booking] N8N_WEBHOOK_URL is not set on production; falling back to N8N_WEBHOOK_TEST_URL',
      );
    }
    return testUrl;
  }

  return testUrl ?? productionUrl;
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
): Promise<
  | { ok: true }
  | { ok: false; reason: N8nForwardFailureReason; status?: number }
> {
  const webhookUrl = getN8nWebhookUrl();
  const secret = readServerEnv('N8N_WEBHOOK_SECRET');
  const secretHeader = getN8nWebhookSecretHeader();

  if (!webhookUrl) {
    console.error(
      '[booking] Missing webhook URL — set N8N_WEBHOOK_URL (production) and/or N8N_WEBHOOK_TEST_URL in Vercel env vars',
    );
    return { ok: false, reason: 'missing_webhook_url' };
  }

  if (!secret) {
    console.error('[booking] N8N_WEBHOOK_SECRET is not configured in Vercel env vars');
    return { ok: false, reason: 'missing_secret' };
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    [secretHeader]: secret,
  };

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      console.error('[booking] n8n webhook failed:', response.status, body);
      return { ok: false, reason: 'n8n_rejected', status: response.status };
    }

    return { ok: true };
  } catch (error) {
    console.error('[booking] n8n webhook request error:', error);
    return { ok: false, reason: 'network_error' };
  }
}

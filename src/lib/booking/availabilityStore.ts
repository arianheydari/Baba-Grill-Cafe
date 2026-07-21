/**
 * Server-only persistence for booking availability rules.
 *
 * Production (Vercel): Upstash Redis via its REST API — set
 * UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (or the KV_REST_API_*
 * pair the Vercel marketplace integration provides).
 *
 * Local dev / self-hosted fallback: a JSON file in `.data/` (gitignored).
 * Note the file fallback does NOT persist across deploys on serverless hosts.
 */
import { promises as fs } from 'fs';
import path from 'path';
import {
  parseAvailabilityRules,
  type DateAvailabilityRule,
} from '@/lib/booking/availability';
import { readServerEnv } from '@/lib/booking/env';

const REDIS_KEY = 'baba:booking-availability-rules';
const FILE_PATH = path.join(process.cwd(), '.data', 'booking-availability.json');

interface RedisConfig {
  url: string;
  token: string;
}

function getRedisConfig(): RedisConfig | null {
  const url =
    readServerEnv('UPSTASH_REDIS_REST_URL') ?? readServerEnv('KV_REST_API_URL');
  const token =
    readServerEnv('UPSTASH_REDIS_REST_TOKEN') ??
    readServerEnv('KV_REST_API_TOKEN');
  if (!url || !token) return null;
  return { url, token };
}

async function redisCommand(
  config: RedisConfig,
  command: readonly string[],
): Promise<unknown> {
  const response = await fetch(config.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Availability store request failed (${response.status})`);
  }

  const body = (await response.json()) as { result?: unknown; error?: string };
  if (body.error) {
    throw new Error(`Availability store error: ${body.error}`);
  }
  return body.result ?? null;
}

async function readFileRules(): Promise<unknown> {
  try {
    const raw = await fs.readFile(FILE_PATH, 'utf8');
    return JSON.parse(raw) as unknown;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw err;
  }
}

async function writeFileRules(rules: DateAvailabilityRule[]): Promise<void> {
  await fs.mkdir(path.dirname(FILE_PATH), { recursive: true });
  await fs.writeFile(FILE_PATH, JSON.stringify(rules, null, 2), 'utf8');
}

function warnIfFileStoreInProduction(): void {
  if (process.env.NODE_ENV === 'production') {
    console.warn(
      '[availability] No Redis configured — using file storage, which does not persist on serverless hosts. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.',
    );
  }
}

/** Load the current rules. Throws when the backing store is unreachable. */
export async function getAvailabilityRules(): Promise<DateAvailabilityRule[]> {
  const redis = getRedisConfig();

  let stored: unknown;
  if (redis) {
    const result = await redisCommand(redis, ['GET', REDIS_KEY]);
    if (result === null || result === undefined) return [];
    if (typeof result !== 'string') {
      throw new Error('Availability store returned an unexpected value');
    }
    stored = JSON.parse(result) as unknown;
  } else {
    warnIfFileStoreInProduction();
    stored = await readFileRules();
  }

  const rules = parseAvailabilityRules(stored);
  if (rules === null) {
    console.error('[availability] Stored rules are malformed; ignoring them.');
    return [];
  }
  return rules;
}

/** Replace the full rules list. Throws when the backing store is unreachable. */
export async function saveAvailabilityRules(
  rules: DateAvailabilityRule[],
): Promise<void> {
  const redis = getRedisConfig();
  if (redis) {
    await redisCommand(redis, ['SET', REDIS_KEY, JSON.stringify(rules)]);
    return;
  }
  warnIfFileStoreInProduction();
  await writeFileRules(rules);
}

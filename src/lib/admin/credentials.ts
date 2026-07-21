/** Node-only credential check for the admin login route. */
import { createHash, timingSafeEqual } from 'crypto';
import { readServerEnv } from '@/lib/booking/env';

function safeEqual(a: string, b: string): boolean {
  const hashA = createHash('sha256').update(a).digest();
  const hashB = createHash('sha256').update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

export function isAdminConfigured(): boolean {
  return Boolean(
    readServerEnv('ADMIN_USERNAME') && readServerEnv('ADMIN_PASSWORD'),
  );
}

export function verifyAdminCredentials(
  username: string,
  password: string,
): boolean {
  const expectedUsername = readServerEnv('ADMIN_USERNAME');
  const expectedPassword = readServerEnv('ADMIN_PASSWORD');
  if (!expectedUsername || !expectedPassword) return false;

  const usernameOk = safeEqual(username, expectedUsername);
  const passwordOk = safeEqual(password, expectedPassword);
  return usernameOk && passwordOk;
}

import { NextResponse } from 'next/server';
import {
  isAdminConfigured,
  verifyAdminCredentials,
} from '@/lib/admin/credentials';
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  createSessionToken,
} from '@/lib/admin/session';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const raw = (body ?? {}) as Record<string, unknown>;
  const username = typeof raw.username === 'string' ? raw.username.trim() : '';
  const password = typeof raw.password === 'string' ? raw.password : '';

  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: 'Admin login is not configured on this server.' },
      { status: 503 },
    );
  }

  if (!username || !password || !verifyAdminCredentials(username, password)) {
    return NextResponse.json(
      { error: 'Incorrect username or password.' },
      { status: 401 },
    );
  }

  const token = await createSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: 'Admin login is not configured on this server.' },
      { status: 503 },
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}

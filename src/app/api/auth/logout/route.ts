import { NextResponse } from 'next/server';
import { API_BASE_URL } from '@/lib/config/env.server';
import { cookies } from 'next/headers';
import { logFailure } from '@/lib/utils/log';

export const runtime = 'nodejs';

export async function POST() {
  try {
    const token = (await cookies()).get('access_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    const upstream = await fetch(`${API_BASE_URL}/profile/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!upstream.ok) {
      console.warn('[logout] upstream responded with', upstream.status);
    }
  } catch (e) {
    logFailure('logout', e);
  }

  const res = NextResponse.json({ ok: true });

  const base = {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  };

  res.cookies.set('access_token', '', { ...base, maxAge: 0 });
  res.cookies.set('refresh_token', '', { ...base, maxAge: 0 });

  return res;
}

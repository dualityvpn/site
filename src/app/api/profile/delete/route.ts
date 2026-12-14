export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { proxyWithAccessToken } from '@/lib/utils/backend-proxy';
import { logFailure } from '@/lib/utils/log';

export async function DELETE() {
  try {
    const upstream = await proxyWithAccessToken('/profile', { method: 'DELETE' });
    if (!upstream.ok) return upstream;

    // Signed out once the account is gone.
    const base = { httpOnly: true, secure: true, sameSite: 'lax' as const, path: '/' };
    const res = NextResponse.json({ success: true });
    res.cookies.set('access_token', '', { ...base, maxAge: 0 });
    res.cookies.set('refresh_token', '', { ...base, maxAge: 0 });
    return res;
  } catch (err) {
    logFailure('profile-delete', err);
    return NextResponse.json({ error: 'profile delete handler failed' }, { status: 500 });
  }
}

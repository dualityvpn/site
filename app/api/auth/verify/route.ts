export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { API_BASE_URL } from '@/lib/config/env.server';
import { extractTokens, setAuthCookies } from '@/lib/utils/auth';
import { logFailure } from '@/lib/utils/log';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');

    if (!code) {
      return NextResponse.json(
        { error: 'Magic link code is required' },
        { status: 400 }
      );
    }

    const target = `${API_BASE_URL}/auth/magic-link/verify`;

    const upstream = await fetch(target, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ magic_token: code }),
      cache: 'no-store',
    });

    const json = await upstream.json();

    // If upstream failed, just proxy the status/body (no cookies)
    if (!upstream.ok) {
      console.error('[auth-verify] upstream refused the link, status', upstream.status);
      return NextResponse.json(json, { status: upstream.status });
    }

    // Extract tokens and set cookies
    const tokens = extractTokens(json);
    const res = NextResponse.json(json, { status: upstream.status });
    setAuthCookies(res, tokens);

    return res;
  } catch (err) {
    logFailure('auth-verify', err);
    return NextResponse.json({ error: 'magic link verification failed' }, { status: 500 });
  }
}

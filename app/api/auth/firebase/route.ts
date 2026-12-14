export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { API_BASE_URL } from '@/lib/config/env.server';
import { extractTokens, setAuthCookies } from '@/lib/utils/auth';
import { logFailure } from '@/lib/utils/log';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const target = `${API_BASE_URL}/auth/login/firebase`;

    const upstream = await fetch(target, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        id_token: body.id_token,
        fingerprint: body.fingerprint,
      }),
      cache: 'no-store',
    });

    const contentType = upstream.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      console.error('[firebase-auth] non-JSON response, status', upstream.status);
      return NextResponse.json(
        { error: 'Authentication service unavailable' },
        { status: 502 }
      );
    }

    const json = await upstream.json();

    if (!upstream.ok) {
      return NextResponse.json(json, { status: upstream.status });
    }

    const tokens = extractTokens(json);
    const res = NextResponse.json(json, { status: upstream.status });
    setAuthCookies(res, tokens);

    return res;
  } catch (err) {
    logFailure('firebase-auth', err);
    return NextResponse.json({ error: 'Firebase auth handler failed' }, { status: 500 });
  }
}

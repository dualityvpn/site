export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { API_BASE_URL } from '@/lib/config/env.server';
import { extractTokens, setAuthCookies } from '@/lib/utils/auth';
import { logFailure } from '@/lib/utils/log';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const form = new URLSearchParams();
    form.set('grant_type', 'password');
    form.set('username', body.username);
    form.set('password', body.password);
    if (body.scope) form.set('scope', body.scope);
    if (body.client_id) form.set('client_id', body.client_id);
    if (body.client_secret) form.set('client_secret', body.client_secret);

    const target = `${API_BASE_URL}/auth/login`;

    const upstream = await fetch(target, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: form,
      cache: 'no-store',
    });

    const json = await upstream.json();

    // If upstream failed, just proxy the status/body (no cookies)
    if (!upstream.ok) {
      return NextResponse.json(json, { status: upstream.status });
    }

    // Extract tokens and set cookies
    const tokens = extractTokens(json);
    const res = NextResponse.json(json, { status: upstream.status });
    setAuthCookies(res, tokens);

    return res;
  } catch (err) {
    logFailure('signin', err);
    return NextResponse.json({ error: 'signin handler failed' }, { status: 500 });
  }
}

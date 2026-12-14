export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { API_BASE_URL } from '@/lib/config/env.server';
import { extractTokens, setAuthCookies } from '@/lib/utils/auth';
import { logFailure } from '@/lib/utils/log';

/**
 * Sign in from the Telegram Mini App: forwards the raw `Telegram.WebApp.initData`
 * to user-api, which checks its signature with the bot token, and stores the
 * returned token pair in the same httpOnly cookies as every other login.
 *
 * The policy flags are forwarded only when the client sends `true` (the user
 * accepted them on the terms step); user-api never withdraws an acceptance.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    const initData = body?.init_data;
    if (typeof initData !== 'string' || !initData) {
      return NextResponse.json({ error: 'init_data is required' }, { status: 400 });
    }

    const accepted = (key: string) => body?.[key] === true;
    const target = `${API_BASE_URL}/auth/login/telegram`;

    const upstream = await fetch(target, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        init_data: initData,
        ...(typeof body?.fingerprint === 'string' ? { fingerprint: body.fingerprint } : {}),
        is_accepted_tos: accepted('is_accepted_tos'),
        is_accepted_privacy_policy: accepted('is_accepted_privacy_policy'),
        is_accepted_bandwidth_policy: accepted('is_accepted_bandwidth_policy'),
      }),
      cache: 'no-store',
    });

    const contentType = upstream.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      console.error('[telegram-auth] non-JSON response, status', upstream.status);
      return NextResponse.json({ error: 'Authentication service unavailable' }, { status: 502 });
    }

    const json = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(json, { status: upstream.status });
    }

    // Tokens stay in httpOnly cookies.
    const res = NextResponse.json(
      { meta: null, data: { legal: json?.data?.legal } },
      { status: upstream.status, headers: { 'cache-control': 'no-store' } },
    );
    setAuthCookies(res, extractTokens(json), { embedded: true });
    return res;
  } catch (err) {
    logFailure('telegram-auth', err);
    return NextResponse.json({ error: 'Telegram auth handler failed' }, { status: 500 });
  }
}

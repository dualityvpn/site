
import { API_BASE_URL } from '@/lib/config/env.server';
import { NextResponse } from 'next/server';
import { logFailure } from '@/lib/utils/log';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const target = `${API_BASE_URL}/auth/restore`;

    const upstream = await fetch(target, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: body.email,
      }),
      cache: 'no-store',
    });

    const json = await upstream.json();

    return NextResponse.json(json, { status: upstream.status });
  } catch (err) {
    logFailure('restore', err);
    return NextResponse.json({ error: 'restore handler failed' }, { status: 500 });
  }
}

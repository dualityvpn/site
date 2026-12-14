export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { proxyWithAccessToken } from '@/lib/utils/backend-proxy';
import { logFailure } from '@/lib/utils/log';

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    return proxyWithAccessToken('/profile/settings/email', { method: 'PATCH', body: { email: body.email } });
  } catch (err) {
    logFailure('email-change', err);
    return NextResponse.json({ error: 'email change handler failed' }, { status: 500 });
  }
}

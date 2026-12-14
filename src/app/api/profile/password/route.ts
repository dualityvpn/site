export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { proxyWithAccessToken } from '@/lib/utils/backend-proxy';
import { logFailure } from '@/lib/utils/log';

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    return proxyWithAccessToken('/profile/settings/password', {
      method: 'PATCH',
      body: {
        current_password: body.current_password,
        new_password: body.new_password,
        confirm_password: body.confirm_password,
      },
    });
  } catch (err) {
    logFailure('password-change', err);
    return NextResponse.json({ error: 'password change handler failed' }, { status: 500 });
  }
}

export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { proxyWithAccessToken } from '@/lib/utils/backend-proxy';
import { redeemCodeSchema } from '@/lib/types/code';

/** A typed voucher key, referral code or promo code, redeemed as what it is; or user-api's refusal. */
export async function POST(req: Request) {
  const parsed = redeemCodeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'code is required' }, { status: 400 });
  }
  return proxyWithAccessToken('/code/redeem', { method: 'POST', body: { code: parsed.data.code } });
}

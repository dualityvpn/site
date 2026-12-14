export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { currentWebDiscount } from '@/lib/checkout/discount';
import { logFailure } from '@/lib/utils/log';
import type { CheckoutDiscount } from '@/lib/types/discount';

/**
 * The percent off the first payment the signed-in user's checkout gets: the same answer the
 * checkout route applies, so the prices the plans show are the prices Stripe charges. A visitor
 * who is not signed in has none.
 */
export async function GET() {
  try {
    const discount = await currentWebDiscount();
    const body: CheckoutDiscount = { percent: discount?.percent ?? null };
    return NextResponse.json(body, { headers: { 'cache-control': 'no-store' } });
  } catch (e) {
    logFailure('checkout discount', e);
    return NextResponse.json({ error: 'discount unavailable' }, { status: 502 });
  }
}

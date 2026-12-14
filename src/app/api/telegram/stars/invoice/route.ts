export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { proxyWithAccessToken } from '@/lib/utils/backend-proxy';

/** Invoice link for `Telegram.WebApp.openInvoice`, or the backend's refusal. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const productId = (body as { product_id?: unknown } | null)?.product_id;
  if (typeof productId !== 'string' || !productId) {
    // user-api answers a missing field with 500; refuse it here instead.
    return NextResponse.json({ error: 'product_id is required' }, { status: 400 });
  }
  return proxyWithAccessToken('/telegram/stars/invoice', { method: 'POST', body: { product_id: productId } });
}

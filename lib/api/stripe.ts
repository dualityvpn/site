import { json } from '../utils/api';
import type { CheckoutDiscount } from '../types/discount';

export type StripePrice = {
  id: string;
  unit_amount: number | null;
  currency: string;
  recurring?: {
    interval: 'day' | 'week' | 'month' | 'year';
  } | null;
};

export type StripeProduct = {
  id: string;
  name: string;
  description: string | null;
  images: string[];
  active: boolean;
  default_price?: StripePrice | null;
  metadata?: Record<string, string>;
};

export async function fetchStripeProducts(): Promise<StripeProduct[]> {
  const res = await fetch('/api/products', {
    method: 'GET',
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error('Failed to load products');
  }

  return json<StripeProduct[]>(res);
}

/** The percent off the first payment the signed-in user's checkout gets (null: none). */
export async function fetchCheckoutDiscount(): Promise<CheckoutDiscount> {
  const res = await fetch('/api/checkout/discount', { cache: 'no-store' });
  return json<CheckoutDiscount>(res);
}

export type CheckoutSessionParams = {
  priceId: string;
};

export async function createSubscriptionCheckout(params: CheckoutSessionParams): Promise<string> {
  const res = await fetch('/api/checkout_sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...params,
      mode: 'subscription',
    }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to create subscription checkout');
  }

  const data = await json<{ url: string }>(res);
  return data.url;
}

export async function verifyCheckoutSession(sessionId: string) {
  const res = await fetch(`/api/checkout/verify?session_id=${sessionId}`, {
    cache: 'no-store',
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Verification failed');
  }

  const data = await res.json();
  if (!data.ok) {
    throw new Error('Payment not confirmed');
  }

  return data as { ok: true };
}

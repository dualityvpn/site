'use server';

import { existsSync } from 'node:fs';
import path from 'node:path';
import type { ApiEnvelope } from '@/lib/types/api';
import type { ExternalCheckout, PaymentMethodOffer, PaymentMethodOption } from '@/lib/types/payment';
import { proxyWithAccessToken } from '@/lib/utils/backend-proxy';

// The catalogue's payment methods outside the stores and Stripe (user-api /v1/payments/methods), as the signed-in
// account (the access_token cookie). The plans page and the Mini App show them; nothing here names a method.

// A method's icon, public/assets/payment-methods/<method id>.svg, comes from the private assets: a build without them
// has none, and the page must not ask for a file that is not there.
const ICONS_DIR = 'assets/payment-methods';

function iconOf(methodId: string): string | null {
  const file = `${encodeURIComponent(methodId)}.svg`;
  return existsSync(path.join(process.cwd(), 'public', ICONS_DIR, file)) ? `/${ICONS_DIR}/${file}` : null;
}

/** The methods with their prices, labels in `locale`; empty when there are none or user-api does not answer. */
export async function getPaymentMethods(locale: string): Promise<PaymentMethodOption[]> {
  const answer = await proxyWithAccessToken(`/payments/methods?language=${encodeURIComponent(locale)}`);
  if (!answer.ok) return [];
  const offers = ((await answer.json()) as ApiEnvelope<PaymentMethodOffer[]>).data ?? [];
  return offers.map((offer) => ({ ...offer, icon: iconOf(offer.method_id) }));
}

/** Where the account pays for `productId` with the method; null when user-api refuses (503: temporarily unavailable). */
export async function startExternalPayment(methodId: string, productId: string): Promise<string | null> {
  const answer = await proxyWithAccessToken(`/payments/methods/${encodeURIComponent(methodId)}/checkout`, {
    method: 'POST',
    body: { product_id: productId },
  });
  if (!answer.ok) return null;
  return ((await answer.json()) as ApiEnvelope<ExternalCheckout>).data?.payment_url ?? null;
}

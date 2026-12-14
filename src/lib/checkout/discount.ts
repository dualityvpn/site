import { cookies } from 'next/headers';
import { API_BASE_URL } from '@/lib/config/env.server';
import { followerDiscountEnvelopeSchema, type FollowerDiscount, type WebDiscount } from '@/lib/types/discount';

/**
 * The web rail of user-api's answer: a coupon to apply, when user-api gives one. user-api gives a
 * coupon only while the account holds the discount and the catalogue has one for Stripe.
 */
export function webDiscountOf(answer: FollowerDiscount): WebDiscount | null {
  if (!answer.active || answer.stripe_coupon_id === null || answer.percent === null) return null;
  return { couponId: answer.stripe_coupon_id, percent: answer.percent };
}

/**
 * The discount the signed-in user's Stripe checkout gets, read from user-api with the
 * access_token cookie on the server. null without a cookie or without a discount. The checkout
 * route and the prices the browser shows both come from here, so they cannot differ.
 *
 * @throws Error when user-api does not answer (the caller does not sell at a guessed price)
 */
export async function currentWebDiscount(): Promise<WebDiscount | null> {
  const token = (await cookies()).get('access_token')?.value;
  if (!token) return null;

  const upstream = await fetch(`${API_BASE_URL}/code/discount`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (upstream.status === 401) return null;
  if (!upstream.ok) throw new Error(`user-api /code/discount answered ${upstream.status}`);

  const { data } = followerDiscountEnvelopeSchema.parse(await upstream.json());
  return webDiscountOf(data);
}

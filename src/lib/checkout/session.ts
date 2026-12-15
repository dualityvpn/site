import type Stripe from 'stripe';
import type { WebDiscount } from '@/lib/types/discount';

export type SubscriptionCheckout = {
  /** Stripe price the buyer chose. */
  priceId: string;
  /** The signed-in account: Adapty's Stripe integration puts the payment on it by `customer_user_id`,
   *  read from the session or the subscription; both carry it, so every renewal names the account too.
   *  No e-mail is passed: the buyer types the address for receipts on Stripe's page. */
  buyer: { userId: string };
  /** The follower discount (user-api), or null. */
  discount: WebDiscount | null;
  siteUrl: string;
};

/**
 * The Stripe Checkout Session of a subscription. A follower discount is the session's one
 * discount (`discounts`); the session takes no promotion codes, so the two never meet (Stripe
 * takes one discount per session).
 */
export function subscriptionSessionParams({
  priceId,
  buyer,
  discount,
  siteUrl,
}: SubscriptionCheckout): Stripe.Checkout.SessionCreateParams {
  return {
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${siteUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl}/profile/plans`,
    client_reference_id: buyer.userId,
    metadata: { userId: buyer.userId, customer_user_id: buyer.userId },
    subscription_data: { metadata: { customer_user_id: buyer.userId } },
    ...(discount ? { discounts: [{ coupon: discount.couponId }] } : {}),
  };
}

// GET /v1/code/discount of user-api (user-api docs/PARTNERS.md, "The follower discount"): the
// discount a partner's code gives the signed-in account on its first paid purchase. user-api
// decides it (FollowerDiscountUseCase); the site never does.
import { z } from 'zod';

/** user-api's answer as far as the site reads it. Inactive: every other field empty. */
export const followerDiscountSchema = z.object({
  active: z.boolean(),
  percent: z.number().int().min(1).max(100).nullable(),
  expires_at: z.string().nullable(),
  stripe_coupon_id: z.string().min(1).nullable(),
});

export const followerDiscountEnvelopeSchema = z.object({ data: followerDiscountSchema });

export type FollowerDiscount = z.infer<typeof followerDiscountSchema>;

/** The discount the site's Stripe checkout applies: user-api's coupon and its percent. */
export type WebDiscount = { couponId: string; percent: number };

/** What `GET /api/checkout/discount` answers the browser: the percent off the first payment, or null. */
export type CheckoutDiscount = { percent: number | null };

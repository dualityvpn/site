// POST /v1/code/redeem of user-api (docs/VOUCHERS.md, "One field for every code"): one field for
// a voucher key, a referral code or a promo code, sent as typed.
import { z } from 'zod';

/** user-api's TYPED_CODE_MAX_LENGTH. */
export const CODE_MAX_LENGTH = 64;

export const redeemCodeSchema = z.object({
  code: z.string().trim().min(1).max(CODE_MAX_LENGTH),
});

export type RedeemCodeValues = z.infer<typeof redeemCodeSchema>;

/** What the typed code turned out to be, with what `/v1/voucher/redeem` or `/v1/referral/apply` answers. */
export type RedeemedCode =
  | {
      kind: 'voucher';
      product_id: string;
      access_level: string;
      period_months: number;
      access_until: string;
    }
  | {
      kind: 'referral';
      success: boolean;
      referrer_package_id: string;
      referred_package_id: string;
      referrer_id: string | null;
    };

export interface RedeemCodeResult {
  redeemed: RedeemedCode;
}

/** The `Code.Error.*` message of each refusal; anything else is a generic failure. */
export type CodeErrorKey =
  | 'NotFound'
  | 'AlreadyRedeemed'
  | 'Unavailable'
  | 'ActiveSubscription'
  | 'TooManyAttempts'
  | 'OwnCode'
  | 'Expired'
  | 'AlreadyUsed'
  | 'UnlimitedTraffic';

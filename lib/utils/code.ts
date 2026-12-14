import type { CodeErrorKey } from '@/lib/types/code';
import { apiErrorCode, apiErrorStatus } from '@/lib/utils/api';

// user-api's refusals of POST /v1/code/redeem: the voucher ones (15xxx) and the referral ones
// (13xxx, usecases/api/referral/exceptions.py).
const ERROR_KEYS: Readonly<Record<number, CodeErrorKey>> = {
  15001: 'NotFound',
  15002: 'AlreadyRedeemed',
  15004: 'Unavailable',
  15008: 'ActiveSubscription',
  13201: 'NotFound',
  13202: 'NotFound',
  13203: 'OwnCode',
  13204: 'Expired',
  13205: 'AlreadyUsed',
  13206: 'AlreadyUsed',
  13301: 'UnlimitedTraffic',
};

/** The message of a failed redemption (an error thrown by `json()`), or null for a generic failure. */
export function codeErrorKey(error: unknown): CodeErrorKey | null {
  if (apiErrorStatus(error) === 429) return 'TooManyAttempts';
  const code = apiErrorCode(error);
  return (code !== undefined && ERROR_KEYS[code]) || null;
}

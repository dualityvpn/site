import type { ApiEnvelope } from '@/lib/types/api';
import type { RedeemCodeResult } from '@/lib/types/code';
import type {
  RotateSubscriptionResult,
  StarsInvoiceResult,
  StarsProduct,
  SubscriptionInfo,
  TelegramLoginPayload,
  TelegramLoginResult,
} from '@/lib/types/telegram';
import { getWebApp } from '@/lib/telegram/webapp';
import { generateFingerprint } from '@/lib/utils/fingerprint';
import { json } from '../utils/api';

function dataOf<T>(env: ApiEnvelope<T>): T {
  if (env.data === null) throw { error: 'Empty response' };
  return env.data;
}

// The login body for this Mini App session; policy flags only when the user accepted them.
export function telegramLoginPayload(acceptPolicies = false): TelegramLoginPayload {
  return {
    init_data: getWebApp()?.initData ?? '',
    fingerprint: generateFingerprint(),
    ...(acceptPolicies
      ? { is_accepted_tos: true, is_accepted_privacy_policy: true, is_accepted_bandwidth_policy: true }
      : {}),
  };
}

export async function telegramLoginApi(payload: TelegramLoginPayload): Promise<TelegramLoginResult> {
  const res = await fetch('/api/auth/telegram', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    cache: 'no-store',
  });
  return dataOf(await json<ApiEnvelope<TelegramLoginResult>>(res));
}

// A session that outlives its access token signs in again with Telegram's init data, once.
let relogin: Promise<unknown> | null = null;

async function authed<T>(input: string, init?: RequestInit): Promise<T> {
  const call = () => fetch(input, { cache: 'no-store', ...init });
  let res = await call();
  if (res.status === 401 && getWebApp()?.initData) {
    relogin ??= telegramLoginApi(telegramLoginPayload()).finally(() => {
      relogin = null;
    });
    await relogin;
    res = await call();
  }
  return dataOf(await json<ApiEnvelope<T>>(res));
}

export async function getStarsProducts(): Promise<StarsProduct[]> {
  return authed<StarsProduct[]>('/api/telegram/stars/products');
}

export async function createStarsInvoice(productId: string): Promise<StarsInvoiceResult> {
  return authed<StarsInvoiceResult>('/api/telegram/stars/invoice', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ product_id: productId }),
  });
}

export async function getSubscription(): Promise<SubscriptionInfo> {
  return authed<SubscriptionInfo>('/api/profile/subscription');
}

export async function rotateSubscription(): Promise<RotateSubscriptionResult> {
  return authed<RotateSubscriptionResult>('/api/profile/subscription/rotate', { method: 'POST' });
}

export async function redeemCode(code: string): Promise<RedeemCodeResult> {
  return authed<RedeemCodeResult>('/api/code/redeem', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ code }),
  });
}

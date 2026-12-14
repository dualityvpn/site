// user-api Telegram Mini App endpoints (user-api docs/TELEGRAM.md).
import type { Legal, ProfileStatus } from '@/lib/types/profile';

export interface TelegramLoginPayload {
  init_data: string;
  fingerprint?: string;
  is_accepted_tos?: boolean;
  is_accepted_privacy_policy?: boolean;
  is_accepted_bandwidth_policy?: boolean;
}

export interface TelegramLoginResult {
  legal: Legal;
}

export interface StarsProduct {
  product_id: string;
  access_level: string;
  period_days: number;
  price_stars: number;
  currency: string;
}

export interface StarsInvoiceResult {
  ok: boolean;
  reason: string | null;
  message: string | null;
  invoice_link: string | null;
}

export interface SubscriptionPlan extends ProfileStatus {
  source: 'telegram_stars' | 'store' | 'free';
  will_renew: boolean;
}

export interface SubscriptionUsage {
  current_usage: number; // bytes
  max_usage: number | null; // bytes, null = no limit
  next_reset: string | null;
  is_suspended: boolean;
}

export interface SubscriptionInfo {
  user_id: string;
  plan: SubscriptionPlan;
  usage: SubscriptionUsage;
  subscription_url_xray_json: string;
}

export interface RotateSubscriptionResult extends SubscriptionInfo {
  credentials_revoked: number;
  credentials_not_revoked: number;
}

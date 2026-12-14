import type { BillingCycle } from '@/lib/types/payment';
import type { SubscriptionInfo, SubscriptionPlan } from '@/lib/types/telegram';
import { Plan } from '@/lib/types/profile';
import { planFromStatus } from '@/lib/utils/profile';

export function billingCycle(periodDays: number): BillingCycle {
  return periodDays > 31 ? 'yearly' : 'monthly';
}

// A premium status the profile rules cannot place counts as Premium.
export function subscriptionPlan(sub: SubscriptionInfo): Plan {
  return planFromStatus(sub.plan, sub.usage) ?? Plan.Premium;
}

// How a paid, dated plan continues; null for free, lifetime or no end date.
export type PlanRenewal = { kind: 'renewing' | 'ending' | 'store'; until: string };

export function planRenewal(plan: SubscriptionPlan): PlanRenewal | null {
  if (!plan.is_premium || plan.is_lifetime || !plan.active_until) return null;
  if (plan.source === 'telegram_stars') {
    return { kind: plan.will_renew ? 'renewing' : 'ending', until: plan.active_until };
  }
  return { kind: 'store', until: plan.active_until };
}

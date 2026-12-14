'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { usePricing } from '@/components/PricingProvider/PricingProvider';
import type { PlanId } from '@/lib/pricing/catalog';

export type PlanCopy = { subtitle: string; points: string[] };

/**
 * The plan copy (`Home.Plans`) with the catalogue's figures filled in: the messages hold
 * the free allowance (`{freeWelcomeGb}`, `{freeRecurringMb}`, `{freeRecurringDays}`) and `{maxDevices}`;
 * the values come from the catalogue (PricingProvider).
 */
export function usePlanCopy(): Record<PlanId, PlanCopy> {
  const t = useTranslations('Home.Plans');
  const { planCopy } = usePricing();
  return useMemo(() => {
    const copy = (plan: PlanId): PlanCopy => ({
      subtitle: t(`${plan}.subtitle`, planCopy[plan]),
      // `points` is an array in messages.json; each item is formatted by its index.
      points: (t.raw(`${plan}.points`) as string[]).map((_, i) => t(`${plan}.points.${i}`, planCopy[plan])),
    });
    return { free: copy('free'), basic: copy('basic'), premium: copy('premium') };
  }, [t, planCopy]);
}

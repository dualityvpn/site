'use client';

import { useTranslations } from 'next-intl';
import { Plan } from '@/lib/types/profile';

export function usePlanName(): (plan: Plan) => string {
  const tPlans = useTranslations('Home.Plans');
  const tCard = useTranslations('PlanCard');
  return (plan) => (plan === Plan.Package ? tCard('packagePlan') : tPlans(`${plan}.title`));
}

'use client';

import { useCallback, useMemo, useState } from 'react';
import Image from 'next/image';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import ButtonLink from '@/ui/Button/ButtonLink';
import PricingSwitch from '@/components/PricingSwitch/PricingSwitch';
import { usePricing } from '@/components/PricingProvider/PricingProvider';
import type { BillingCycle } from '@/lib/types/payment';
import type { Period, PlanId, Tier } from '@/lib/pricing/catalog';
import { useSubscriptions } from '@/lib/hooks/useProducts';
import { usePlanCopy } from '@/lib/hooks/usePlanCopy';
import { useSession } from '@/lib/hooks/useProfile';
import { useCheckoutDiscount } from '@/lib/hooks/useCheckout';
import { normalizeStripeProducts } from '@/lib/utils/stripe';
import { convertToUsd } from '@/lib/utils/price';
import { formatLocalPrice } from '@/lib/utils/currency';
import { discountedCents } from '@/lib/pricing/discount';
import bento from '@/styles/bento.module.scss';
import styles from '../page.module.scss';

/** A tier's price for one period as the card shows it, and the full price when a discount is shown. */
type ShownPrice = { label: string; offer: { full: string; percent: number } | null };

const PERIOD_OF: Record<BillingCycle, Period> = { monthly: 'month', yearly: 'year' };

/** Where a plan's button leads: sign-up for the free plan, the checkout for a subscription. */
const CTA_HREF: Record<PlanId, string> = { free: '/signin', basic: '/profile/plans', premium: '/profile/plans' };

/** The theme of a plan's card and of its button. */
const PLAN_LOOK: Record<PlanId, { card: 'gray' | 'white' | 'black'; button: 'white' | 'black' }> = {
  free: { card: 'gray', button: 'white' },
  basic: { card: 'white', button: 'white' },
  premium: { card: 'black', button: 'white' },
};

/**
 * The plans of the pricing page: the title with the billing switch, then a card per plan with its
 * price, what it includes and its button. Prices are the catalogue's (PricingProvider), replaced by
 * the live Stripe prices once they load; a signed-in follower sees the price the checkout charges.
 */
const PlansSection = () => {
  const { subscriptions: canonical } = usePricing();
  const t = useTranslations('Home.Plans');
  const tOverview = useTranslations('Home.PlansOverview');
  const tPricing = useTranslations('Pricing.Plans');
  const tCard = useTranslations('PlanCard');
  const tBilling = useTranslations('Common.billing');
  const planCopy = usePlanCopy();
  const locale = useLocale();
  const { data: stripeProducts } = useSubscriptions();
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const { data: session } = useSession();
  const discountPercent = useCheckoutDiscount(session?.authenticated === true);

  const normalized = useMemo(
    () => (stripeProducts ? normalizeStripeProducts(stripeProducts) : null),
    [stripeProducts],
  );

  const price = useCallback(
    (tier: Tier, period: Period): ShownPrice => {
      const cents =
        normalized?.[tier]?.[period]?.default_price?.unit_amount || Math.round(canonical[tier][period] * 100);
      const shown = discountPercent === null ? cents : discountedCents(cents, discountPercent);
      const label = (amount: number) => formatLocalPrice(convertToUsd(amount), locale);
      return {
        label: label(shown),
        offer: discountPercent === null ? null : { full: label(cents), percent: discountPercent },
      };
    },
    [normalized, canonical, discountPercent, locale],
  );

  const period = PERIOD_OF[cycle];
  const plans: PlanId[] = ['free', 'basic', 'premium'];

  return (
    <>
      <div className={clsx(bento.span12, styles.plansHeader)}>
        <div className={styles.plansHeading}>
          <h2 className={styles.plansTitle}>{tOverview('title')}</h2>
          <p className={styles.plansLead}>{tPricing('lead')}</p>
        </div>
        <PricingSwitch
          value={cycle}
          onChange={setCycle}
        />
        <Image
          src="/assets/images/sections/home/hand.png"
          alt=""
          width={400}
          height={795}
          sizes="110px"
          className={clsx(bento.peek, styles.headerHand)}
        />
      </div>

      {plans.map((plan) => {
        const look = PLAN_LOOK[plan];
        const shown = plan === 'free' ? null : price(plan, period);
        // The other period's price: "or … a month" under a yearly price, "or … a year" under a monthly one.
        const other = plan === 'free' ? null : price(plan, period === 'year' ? 'month' : 'year');
        const onBlack = look.card === 'black';
        return (
          <Card
            key={plan}
            theme={look.card}
            className={clsx(
              bento.card,
              bento.span4,
              look.card === 'white' && bento.outlined,
              styles.plan,
              onBlack && styles.planDark,
            )}
          >
            {plan === 'premium' && (
              <span className={clsx(bento.chip, styles.planTag)}>{tOverview('routingTag')}</span>
            )}
            <h3 className={styles.planName}>{t(`${plan}.title`)}</h3>
            <div className={styles.planPrice}>
              {shown?.offer && <s className={styles.fullPrice}>{shown.offer.full}</s>}
              <span className={styles.planAmount}>{shown ? shown.label : formatLocalPrice(0, locale)}</span>
              {shown && (
                <span className={styles.planPeriod}>/{tBilling(period === 'year' ? 'perYear' : 'perMonth')}</span>
              )}
            </div>
            {other && (
              <span className={styles.planAlternative}>
                {tPricing(period === 'year' ? 'orMonthly' : 'orYearly', { price: other.label })}
              </span>
            )}
            {shown?.offer && (
              <p className={styles.planOffer}>
                {tCard('firstPaymentOff', { percent: shown.offer.percent, price: shown.offer.full })}
              </p>
            )}
            <p className={styles.planSubtitle}>{planCopy[plan].subtitle}</p>
            <ul className={clsx(bento.checklist, onBlack && bento.checklistOnBlack)}>
              {planCopy[plan].points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <ButtonLink
              href={CTA_HREF[plan]}
              theme={look.button}
              className={clsx(
                bento.action,
                styles.planButton,
                plan === 'basic' ? bento.outlinedAction : bento.borderless,
              )}
            >
              {t(`${plan}.cta`)}
            </ButtonLink>
          </Card>
        );
      })}
    </>
  );
};

export default PlansSection;

'use client';

import SectionWithHeader from '@/ui/SectionWithHeader/SectionWithHeader';
import PricingSwitch from '@/components/PricingSwitch/PricingSwitch';
import type { BillingCycle } from '@/lib/types/payment';
import { useMemo, useState } from 'react';
import styles from './choose-the-plan.module.scss';
import Button from '@/ui/Button/Button';
import Card from '@/ui/Card/Card';
import PlanCarousel, { type Plan } from '@/components/PlanCarousel/PlanCarousel';
import { useSubscriptions } from '@/lib/hooks/useProducts';
import { Link } from '@/i18n/routing';
import { normalizeStripeProducts, PricesPerPeriod } from '@/lib/utils/stripe';
import { convertToUsd } from '@/lib/utils/price';
import { useTranslations, useLocale } from 'next-intl';
import { convertPrice, getCurrencySymbol } from '@/lib/utils/currency';
import { usePricing } from '@/components/PricingProvider/PricingProvider';
import { usePlanCopy } from '@/lib/hooks/usePlanCopy';
import { useSession } from '@/lib/hooks/useProfile';
import { useCheckoutDiscount } from '@/lib/hooks/useCheckout';
import { discountedCents } from '@/lib/pricing/discount';

const ChooseThePlanSection = () => {
  // Canonical prices (duality-config, via the server layout): shown until the
  // live Stripe prices load, and for any price Stripe does not return.
  const { subscriptions: canonical } = usePricing();
  const t = useTranslations('Home.Plans');
  const planCopy = usePlanCopy();
  const locale = useLocale();
  const { data: stripeProducts } = useSubscriptions();
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const tCard = useTranslations('PlanCard');
  // A signed-in follower sees the price the checkout charges (its first payment).
  const { data: session } = useSession();
  const discountPercent = useCheckoutDiscount(session?.authenticated === true);

  const freePoints = planCopy.free.points;
  const basicPoints = planCopy.basic.points;
  const premiumPoints = planCopy.premium.points;
  const currencySymbol = getCurrencySymbol(locale);
  const isRub = locale === 'ru';

  const normalized = useMemo(() => {
    if (!stripeProducts) return null;
    return normalizeStripeProducts(stripeProducts);
  }, [stripeProducts]);

  // Per plan: the amount shown and its label, and the full price's label when a discount is shown.
  const prices = useMemo(() => {
    const period = cycle === 'yearly' ? 'year' : 'month';
    const label = (usd: number) => {
      const amount = convertPrice(usd, locale);
      return isRub ? `${amount} ${currencySymbol}` : `${currencySymbol}${amount}`;
    };
    const price = (entry: PricesPerPeriod | undefined, tier: 'basic' | 'premium') => {
      const cents = entry?.[period]?.default_price?.unit_amount || Math.round(canonical[tier][period] * 100);
      const shown = discountPercent === null ? cents : discountedCents(cents, discountPercent);
      return {
        amount: convertPrice(convertToUsd(shown), locale),
        label: label(convertToUsd(shown)),
        offer: discountPercent === null ? null : { full: label(convertToUsd(cents)), percent: discountPercent },
      };
    };

    return { basic: price(normalized?.basic, 'basic'), premium: price(normalized?.premium, 'premium') };
  }, [normalized, cycle, locale, canonical, discountPercent, isRub, currencySymbol]);

  const mobilePlans = useMemo(
    () =>
      [
        {
          id: 'free',
          title: t('free.title'),
          subtitle: planCopy.free.subtitle,
          priceLabel: '',
          cta: t('free.cta'),
          theme: 'black' as const,
          points: freePoints,
        },
        {
          id: 'basic',
          title: t('basic.title'),
          subtitle: planCopy.basic.subtitle,
          priceLabel: prices.basic.label,
          cta: t('basic.cta'),
          theme: 'white' as const,
          points: basicPoints,
        },
        {
          id: 'premium',
          title: t('premium.title'),
          subtitle: planCopy.premium.subtitle,
          priceLabel: prices.premium.label,
          cta: t('premium.cta'),
          theme: 'white' as const,
          points: premiumPoints,
        },
      ] as Plan[],
    [prices.basic.label, prices.premium.label, t, planCopy, freePoints, basicPoints, premiumPoints],
  );

  return (
    <SectionWithHeader
      header={t('title')}
      headerRight={
        <PricingSwitch
          value={cycle}
          onChange={setCycle}
        />
      }
    >
      <Card
        theme="black"
        className={styles.outer}
      >
        <div className={styles.outerContainer}>
          <h3 className={styles.header}>{t('free.title')}</h3>
          <div>
            {!isRub && <span className={styles.bigPrice}>{currencySymbol}</span>}
            <span className={styles.bigPrice}>0</span>
            {isRub && <span className={styles.bigPrice}> {currencySymbol}</span>}
            <span className={styles.smallPrice}>/{t('billing.perMonth')}</span>
          </div>

          <p className={styles.subtitle}>{planCopy.free.subtitle}</p>

          <ul className={styles.list}>
            {freePoints.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>

          <Link href={'/signin'}>
            <Button
              theme="black"
              className={styles.ctaFree}
            >
              {t('free.cta')}
            </Button>
          </Link>
        </div>

        {/* inner white */}
        <Card
          theme="white"
          className={styles.inner}
        >
          {/* BASIC */}
          <div className={styles.plan}>
            <h3 className={styles.header}>{t('basic.title')}</h3>
            <div>
              {prices.basic.offer && <s className={styles.fullPrice}>{prices.basic.offer.full}</s>}
              {!isRub && <span className={styles.bigPrice}>{currencySymbol}</span>}
              <span className={styles.bigPrice}>{prices.basic.amount}</span>
              {isRub && <span className={styles.bigPrice}> {currencySymbol}</span>}
              <span className={styles.smallPrice}>/{cycle === 'monthly' ? t('billing.perMonth') : t('billing.perYear')}</span>
            </div>
            {prices.basic.offer && (
              <p className={styles.offer}>
                {tCard('firstPaymentOff', { percent: prices.basic.offer.percent, price: prices.basic.offer.full })}
              </p>
            )}
            <p className={styles.subtitle}>{planCopy.basic.subtitle}</p>
            <ul className={styles.list}>
              {basicPoints.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <Link
              className={styles.cta}
              href="/profile/plans"
            >
              <Button
                theme="black"
                className={styles.cta}
              >
                {t('basic.cta')}
              </Button>
            </Link>
          </div>

          {/* PREMIUM */}
          <div className={styles.plan}>
            <h3 className={styles.header}>{t('premium.title')}</h3>
            <div>
              {prices.premium.offer && <s className={styles.fullPrice}>{prices.premium.offer.full}</s>}
              {!isRub && <span className={styles.bigPrice}>{currencySymbol}</span>}
              <span className={styles.bigPrice}>{prices.premium.amount}</span>
              {isRub && <span className={styles.bigPrice}> {currencySymbol}</span>}
              <span className={styles.smallPrice}>/{cycle === 'monthly' ? t('billing.perMonth') : t('billing.perYear')}</span>
            </div>
            {prices.premium.offer && (
              <p className={styles.offer}>
                {tCard('firstPaymentOff', { percent: prices.premium.offer.percent, price: prices.premium.offer.full })}
              </p>
            )}
            <p className={styles.subtitle}>{planCopy.premium.subtitle}</p>
            <ul className={styles.list}>
              {premiumPoints.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <Link
              className={styles.cta}
              href="/profile/plans"
            >
              <Button
                theme="black"
                className={styles.cta}
              >
                {t('premium.cta')}
              </Button>
            </Link>
          </div>
        </Card>
      </Card>

      <div className={styles.mobileOnly}>
        <PlanCarousel plans={mobilePlans} />
      </div>
    </SectionWithHeader>
  );
};

export default ChooseThePlanSection;

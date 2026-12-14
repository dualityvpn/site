'use client';

import { useState } from 'react';
import { useProducts, useSubscriptions } from '@/lib/hooks/useProducts';
import styles from './page.module.scss';
import { normalizeStripeProducts } from '@/lib/utils/stripe';
import { AccessTier, planFromProfile, canSelectPlan } from '@/lib/utils/profile';
import { useProfile, useProfileLimits } from '@/lib/hooks/useProfile';
import { useCheckoutDiscount, useSubscriptionCheckout } from '@/lib/hooks/useCheckout';
import SubscriptionCard from '@/components/SubscriptionCard/SubscriptionCard';
import Button from '@/ui/Button/Button';
import { BillingCycle } from '@/lib/types/payment';
import { useLocale, useTranslations } from 'next-intl';
import { convertToUsd } from '@/lib/utils/price';
import { formatMoney, formatUsd } from '@/lib/pricing/format';
import { discountedCents } from '@/lib/pricing/discount';
import { useFormatDate } from '@/lib/hooks/useFormatDate';
import { usePlanCopy } from '@/lib/hooks/usePlanCopy';
import type { StripeProduct } from '@/lib/api/stripe';
import { methodPrice, useExternalPayment, usePaymentMethods } from '@/lib/hooks/usePaymentMethods';
import PaymentMethodIcon from '@/components/PaymentMethodIcon/PaymentMethodIcon';
import PaymentUnavailableModal from '@/components/PaymentUnavailableModal/PaymentUnavailableModal';

type PlanType = 'basic' | 'premium';
type PaymentMethod = 'card';

export default function PlansPage() {
  const { isLoading: isProductsLoading, error } = useProducts();
  const { data: profile, isLoading: isMeLoading } = useProfile();
  const { data: limits } = useProfileLimits();
  const { data: subscriptions } = useSubscriptions();
  const tPlans = useTranslations('Home.Plans');
  const planCopy = usePlanCopy();
  const tCard = useTranslations('PlanCard');
  const tBilling = useTranslations('Common.billing');
  const formatDate = useFormatDate();
  const locale = useLocale();
  const tMethods = useTranslations('PaymentMethods');
  const t = useTranslations('Account.plans');
  const tCommon = useTranslations('Common');

  const normalizedSubscriptions = subscriptions?.length ? normalizeStripeProducts(subscriptions) : null;
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [selectedPlan, setSelectedPlan] = useState<PlanType | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  // A method of the catalogue outside the stores and Stripe, chosen in place of card.
  const [externalMethodId, setExternalMethodId] = useState<string | null>(null);
  const { data: externalMethods } = usePaymentMethods();
  const externalPayment = useExternalPayment();

  // The percent off the first payment the checkout applies (user-api's answer, read by the
  // site's server): the cards show what Stripe will charge.
  const discountPercent = useCheckoutDiscount();
  const subscriptionCheckout = useSubscriptionCheckout();
  const isCheckoutLoading = subscriptionCheckout.isPending;

  const tier: AccessTier | null = profile ? planFromProfile(profile, limits) : null;

  if (isProductsLoading || isMeLoading || !tier) {
    return <div style={{ padding: 24 }}>{t('loading')}</div>;
  }

  if (error) {
    return <div style={{ padding: 24, color: 'red' }}>{t('loadFailed')}</div>;
  }

  // Stripe price of a plan for the selected cycle in cents; null hides its card.
  const stripeCents = (group: { month?: StripeProduct; year?: StripeProduct } | undefined): number | null =>
    (cycle === 'monthly' ? group?.month : group?.year)?.default_price?.unit_amount || null;
  const period = tBilling(cycle === 'monthly' ? 'perMonth' : 'perYear');

  const activeUntil = profile?.status.active_until;
  const cards = (['basic', 'premium'] as const)
    .map((plan) => {
      const cents = stripeCents(normalizedSubscriptions?.[plan]);
      const usd =
        cents === null
          ? null
          : convertToUsd(discountPercent === null ? cents : discountedCents(cents, discountPercent));
      // The full price and the percent off, when the card shows a discounted price.
      const discount =
        cents === null || discountPercent === null ? null : { fullUsd: convertToUsd(cents), percent: discountPercent };
      const canBuy = canSelectPlan(tier, plan);
      // The badge only on the account's plan when it cannot be selected again.
      const isCurrent = tier === plan && !canBuy;
      const detail = activeUntil ? tCard('activeUntil', { date: formatDate(activeUntil) }) : undefined;
      const current = isCurrent ? { label: tCard('currentPlan'), detail } : undefined;
      return { plan, usd, discount, canBuy, current };
    })
    .filter((card): card is typeof card & { usd: number } => card.usd !== null);

  // The chosen method outside the stores and its price of the chosen plan and cycle.
  const cycleMonths = cycle === 'monthly' ? 1 : 12;
  const externalMethod = externalMethods?.find((method) => method.method_id === externalMethodId);
  const externalPrice =
    externalMethod && selectedPlan ? methodPrice(externalMethod, selectedPlan, cycleMonths) : undefined;
  const chooseMethod = (method: PaymentMethod | null, externalId: string | null = null) => {
    setPaymentMethod(method);
    setExternalMethodId(externalId);
  };

  const togglePlan = (plan: PlanType) => {
    setSelectedPlan((prev) => (prev === plan ? null : plan));
  };

  const handleSubscribe = () => {
    if (externalMethod && externalPrice) {
      externalPayment.pay(externalMethod, externalPrice.product_id);
      return;
    }
    if (!selectedPlan || !paymentMethod || !profile || !normalizedSubscriptions) return;

    const productGroup = normalizedSubscriptions[selectedPlan];
    const activeProduct = cycle === 'monthly' ? productGroup?.month : productGroup?.year;
    const priceId = activeProduct?.default_price?.id;
    if (!priceId) return;
    subscriptionCheckout.mutate({ priceId });
  };

  return (
    <div className={styles.wrap}>
      {subscriptions && (
        <div className={styles.block}>
          <div className={styles.subHeader}>
            <h2 className={styles.subsTitle}>{t('subscription')}</h2>
            <div className={styles.switch}>
              <button
                type="button"
                onClick={() => setCycle('monthly')}
                className={cycle === 'monthly' ? styles.switchBtnActive : styles.switchBtn}
              >
                {tBilling('monthly')}
              </button>
              <button
                type="button"
                onClick={() => setCycle('yearly')}
                className={cycle === 'yearly' ? styles.switchBtnActive : styles.switchBtn}
              >
                {tBilling('yearly')}
              </button>
            </div>
          </div>

          <div
            className={styles.subGrid}
            role="radiogroup"
            aria-label={tPlans('title')}
          >
            {cards.map(({ plan, usd, discount, canBuy, current }) => (
              <SubscriptionCard
                key={plan}
                name={tPlans(`${plan}.title`)}
                subtitle={planCopy[plan].subtitle}
                price={formatUsd(usd)}
                fullPrice={discount ? formatUsd(discount.fullUsd) : undefined}
                period={period}
                offer={
                  discount
                    ? tCard('firstPaymentOff', { percent: discount.percent, price: formatUsd(discount.fullUsd) })
                    : undefined
                }
                priceNote={cycle === 'yearly' ? tCard('perMonthEquivalent', { price: formatUsd(usd / 12) }) : undefined}
                renewal={tCard('renewsEvery', { period })}
                features={planCopy[plan].points}
                current={current}
                selection={{
                  selected: selectedPlan === plan,
                  onSelect: () => togglePlan(plan),
                  disabled: !canBuy,
                }}
              />
            ))}

            {!normalizedSubscriptions && (
              <p className={styles.emptyNote}>{t('empty')}</p>
            )}
          </div>

          <div className={styles.paymentSection}>
            <h3 className={styles.paymentTitle}>{t('paymentMethod')}</h3>
            <div className={styles.paymentMethods} role="radiogroup" aria-label={t('paymentMethod')}>
              <label
                className={paymentMethod === 'card' ? styles.paymentOptionActive : styles.paymentOption}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={paymentMethod === 'card'}
                  onChange={() => chooseMethod('card')}
                  className={styles.paymentRadioInput}
                />
                <span className={styles.radioCircle} />
                <img src="/assets/icons/cards.svg" alt="" height={20} />
                {t('payWithCard')}
              </label>
              {externalMethods?.map((method) => {
                const price = selectedPlan ? methodPrice(method, selectedPlan, cycleMonths) : undefined;
                const isChosen = method.method_id === externalMethodId;
                // A chosen plan the method does not sell cannot be paid with it.
                const isDisabled = Boolean(selectedPlan) && !price;
                return (
                  <label
                    key={method.method_id}
                    className={
                      isDisabled
                        ? styles.paymentOptionDisabled
                        : isChosen
                          ? styles.paymentOptionActive
                          : styles.paymentOption
                    }
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.method_id}
                      checked={isChosen}
                      onChange={() => chooseMethod(null, method.method_id)}
                      disabled={isDisabled}
                      className={styles.paymentRadioInput}
                    />
                    <span className={styles.radioCircle} />
                    {price
                      ? tMethods('priced', {
                          method: method.label,
                          price: formatMoney(price.price, price.currency, locale),
                        })
                      : method.label}
                    <PaymentMethodIcon src={method.icon} />
                  </label>
                );
              })}
            </div>
          </div>

          <Button
            theme="black"
            size="small"
            fullwidth
            disabled={
              !selectedPlan ||
              (externalMethod ? !externalPrice : !paymentMethod) ||
              isCheckoutLoading ||
              externalPayment.isPending
            }
            className={styles.subscribeBtn}
            onClick={handleSubscribe}
          >
            {isCheckoutLoading || externalPayment.isPending
              ? tCommon('processing')
              : externalPrice
                ? tMethods('pay', { price: formatMoney(externalPrice.price, externalPrice.currency, locale) })
                : t('subscribe')}
          </Button>
          <PaymentUnavailableModal
            method={externalPayment.unavailable}
            onClose={externalPayment.close}
          />
        </div>
      )}
    </div>
  );
}

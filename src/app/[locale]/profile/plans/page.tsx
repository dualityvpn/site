'use client';

import { useId, useState } from 'react';
import clsx from 'clsx';
import { useProducts, useSubscriptions } from '@/lib/hooks/useProducts';
import styles from './page.module.scss';
import { normalizeStripeProducts } from '@/lib/utils/stripe';
import { planFromProfile, canSelectPlan } from '@/lib/utils/profile';
import { useProfile, useProfileLimits } from '@/lib/hooks/useProfile';
import { useCheckoutDiscount, useSubscriptionCheckout } from '@/lib/hooks/useCheckout';
import SubscriptionCard from '@/components/SubscriptionCard/SubscriptionCard';
import AccountPage from '@/components/AccountPage/AccountPage';
import PricingSwitch from '@/components/PricingSwitch/PricingSwitch';
import { usePricing } from '@/components/PricingProvider/PricingProvider';
import Button from '@/ui/Button/Button';
import account from '@/styles/account.module.scss';
import { BillingCycle } from '@/lib/types/payment';
import { useLocale, useTranslations } from 'next-intl';
import { convertToUsd } from '@/lib/utils/price';
import { formatMoney, formatUsd } from '@/lib/pricing/format';
import { discountedCents } from '@/lib/pricing/discount';
import { useFormatDate } from '@/lib/hooks/useFormatDate';
import { usePlanName } from '@/lib/hooks/usePlanName';
import { Plan } from '@/lib/types/profile';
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
  const { planCopy } = usePricing();
  const planName = usePlanName();
  const payWithId = useId();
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

  const tier = profile ? planFromProfile(profile, limits) : null;

  if (isProductsLoading || isMeLoading || !tier) {
    return (
      <AccountPage
        title={t('title')}
        back
      >
        <p className={account.state}>{t('loading')}</p>
      </AccountPage>
    );
  }

  if (error) {
    return (
      <AccountPage
        title={t('title')}
        back
      >
        <p className={account.error}>{t('loadFailed')}</p>
      </AccountPage>
    );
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

  // The chosen plan and cycle with what it costs by the chosen method, next to the Subscribe button.
  const selectedCard = cards.find((card) => card.plan === selectedPlan);
  const selectedPrice = externalPrice
    ? formatMoney(externalPrice.price, externalPrice.currency, locale)
    : selectedCard && formatUsd(selectedCard.usd);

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
    <AccountPage
      title={t('title')}
      back
    >
      {subscriptions && (
        <>
          <section className={styles.strip}>
            <span>
              {tier === Plan.Free
                ? t.rich('currentFree', { ...planCopy.free, plan: planName(tier), b: (chunks) => <b>{chunks}</b> })
                : t.rich('current', { plan: planName(tier), b: (chunks) => <b>{chunks}</b> })}
            </span>
            <PricingSwitch
              size="small"
              value={cycle}
              onChange={setCycle}
            />
          </section>

          <div
            className={styles.tiles}
            role="radiogroup"
            aria-label={tPlans('title')}
          >
            {cards.map(({ plan, usd, discount, canBuy, current }) => (
              <SubscriptionCard
                key={plan}
                name={tPlans(`${plan}.title`)}
                summary={t(`summary.${plan}`, planCopy[plan])}
                price={formatUsd(usd)}
                fullPrice={discount ? formatUsd(discount.fullUsd) : undefined}
                period={period}
                offer={
                  discount
                    ? tCard('firstPaymentOff', { percent: discount.percent, price: formatUsd(discount.fullUsd) })
                    : undefined
                }
                priceNote={cycle === 'yearly' ? tCard('perMonthEquivalent', { price: formatUsd(usd / 12) }) : undefined}
                current={current}
                dark={plan === 'premium'}
                tag={plan === 'premium' ? t('routingTag') : undefined}
                selection={{
                  selected: selectedPlan === plan,
                  onSelect: () => togglePlan(plan),
                  disabled: !canBuy,
                }}
              />
            ))}

            {!normalizedSubscriptions && <p className={account.state}>{t('empty')}</p>}
          </div>

          <section className={styles.payBar}>
            <div className={styles.methods}>
              <span
                id={payWithId}
                className={styles.payWith}
              >
                {t('payWith')}
              </span>
              <div
                className={styles.methodList}
                role="radiogroup"
                aria-labelledby={payWithId}
              >
                <label className={clsx(styles.method, paymentMethod === 'card' && styles.methodActive)}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => chooseMethod('card')}
                    className={styles.methodInput}
                  />
                  {t('card')}
                </label>
                {externalMethods?.map((method) => {
                  const price = selectedPlan ? methodPrice(method, selectedPlan, cycleMonths) : undefined;
                  const isChosen = method.method_id === externalMethodId;
                  // A chosen plan the method does not sell cannot be paid with it.
                  const isDisabled = Boolean(selectedPlan) && !price;
                  return (
                    <label
                      key={method.method_id}
                      className={clsx(
                        styles.method,
                        isChosen && styles.methodActive,
                        isDisabled && styles.methodDisabled,
                      )}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.method_id}
                        checked={isChosen}
                        onChange={() => chooseMethod(null, method.method_id)}
                        disabled={isDisabled}
                        className={styles.methodInput}
                      />
                      <PaymentMethodIcon
                        src={method.icon}
                        height={16}
                      />
                      {price
                        ? tMethods('priced', {
                            method: method.label,
                            price: formatMoney(price.price, price.currency, locale),
                          })
                        : method.label}
                    </label>
                  );
                })}
              </div>
            </div>

            <div className={styles.checkout}>
              {selectedPlan && selectedPrice && (
                <span className={styles.total}>
                  {t.rich('total', {
                    plan: tPlans(`${selectedPlan}.title`),
                    cycle,
                    price: selectedPrice,
                    b: (chunks) => <b>{chunks}</b>,
                  })}
                </span>
              )}
              <Button
                theme="black"
                size="xsmall"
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
            </div>
          </section>
          <PaymentUnavailableModal
            method={externalPayment.unavailable}
            onClose={externalPayment.close}
          />
        </>
      )}
    </AccountPage>
  );
}

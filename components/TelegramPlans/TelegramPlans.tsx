'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import PaymentMethodIcon from '@/components/PaymentMethodIcon/PaymentMethodIcon';
import PaymentUnavailableModal from '@/components/PaymentUnavailableModal/PaymentUnavailableModal';
import PlanFeatures from '@/components/PlanFeatures/PlanFeatures';
import TelegramScreenState from '@/components/TelegramScreenState/TelegramScreenState';
import { useStarsProducts, useSubscriptionInfo } from '@/lib/hooks/useTelegramSubscription';
import { useExternalPayment, usePaymentMethods } from '@/lib/hooks/usePaymentMethods';
import { useStarsPayment } from '@/lib/hooks/useStarsPayment';
import { usePaymentPending } from '@/lib/hooks/usePaymentPending';
import { useBackButton, useMainButton } from '@/lib/hooks/useTelegramButtons';
import { useFormatDate } from '@/lib/hooks/useFormatDate';
import { usePlanName } from '@/lib/hooks/usePlanName';
import { usePlanCopy } from '@/lib/hooks/usePlanCopy';
import { formatMoney } from '@/lib/pricing/format';
import { planRenewal, subscriptionPlan } from '@/lib/telegram/subscription';
import { MINI_APP_ROUTES } from '@/lib/telegram/webapp';
import screen from '@/styles/telegram-screen.module.scss';
import { defaultOffer, paymentOptions, type PaymentOption, type PlanOffer } from './plan-options';
import styles from './TelegramPlans.module.scss';

const ACTIVE_NOTICE_KEYS = {
  renewing: 'activeNotice',
  ending: 'activeNoticeEnding',
  store: 'activeNoticeStore',
} as const;
const PERIOD_KEYS = { 1: 'periodMonth', 12: 'periodYear' } as const;
const PER_PERIOD_KEYS = { 1: 'perMonth', 12: 'perYear' } as const;

// The way to pay first (Telegram Stars or a method of the catalogue), then one of the plans it sells; Telegram's
// MainButton pays for the choice.
export default function TelegramPlans() {
  const t = useTranslations('TelegramMiniApp.plans');
  const tPlans = useTranslations('Home.Plans');
  const tMethods = useTranslations('PaymentMethods');
  const tCard = useTranslations('PlanCard');
  const tCommon = useTranslations('TelegramMiniApp.common');
  const tBilling = useTranslations('Common.billing');
  const locale = useLocale();
  const planCopy = usePlanCopy();
  const planName = usePlanName();
  const date = useFormatDate();
  const router = useRouter();
  const stars = useStarsProducts();
  const methods = usePaymentMethods();
  const { data: sub } = useSubscriptionInfo();
  const { pay: payStars, phase, notice } = useStarsPayment(() => router.push(MINI_APP_ROUTES.home));
  const external = useExternalPayment();
  const { pending } = usePaymentPending();
  const [choice, setChoice] = useState<{ optionKey: string; productId: string } | null>(null);

  const options = paymentOptions(stars.data ?? [], methods.data ?? []);
  const option = options.find((o) => o.key === choice?.optionKey) ?? options[0];
  const offer = option?.offers.find((o) => o.productId === choice?.productId) ?? defaultOffer(option?.offers ?? []);

  const renewal = sub ? planRenewal(sub.plan) : null;
  const currentPlan = sub && renewal ? subscriptionPlan(sub) : null;
  // A cancelled Stars plan can be bought again; a renewing or store plan is not bought twice.
  const isLocked = (o: PlanOffer) => o.plan === currentPlan && renewal?.kind !== 'ending';
  const canBuy = Boolean(offer && !isLocked(offer));

  const price = (o: PaymentOption, plan: PlanOffer) =>
    o.kind === 'stars' ? t('starsPrice', { count: plan.amount }) : formatMoney(plan.amount, plan.currency, locale);
  const perPeriod = (plan: PlanOffer) => tBilling(PER_PERIOD_KEYS[plan.periodMonths]);
  const optionHint = (o: PaymentOption) => {
    const cheapest = defaultOffer(o.offers);
    if (!cheapest) return '';
    return o.offers.length === 1
      ? t('pricePerPeriod', { price: price(o, cheapest), period: perPeriod(cheapest) })
      : t('fromPrice', { price: price(o, cheapest) });
  };

  useBackButton(() => router.push(MINI_APP_ROUTES.home));
  const payText =
    option && offer
      ? option.kind === 'stars'
        ? t('subscribe', { price: price(option, offer), period: perPeriod(offer) })
        : t('pay', { price: price(option, offer) })
      : '';
  // After a payment in this session: no second payment, only the way back.
  useMainButton({
    text: pending ? t('backToAccess') : payText,
    onClick: () => {
      if (pending) router.push(MINI_APP_ROUTES.home);
      else if (option?.kind === 'stars' && offer) payStars(offer.productId);
      else if (option?.kind === 'external' && offer) external.pay(option.method, offer.productId);
    },
    progress: phase === 'paying' || external.isPending,
    visible: pending || canBuy,
  });
  const shownNotice = notice ?? (pending ? { text: tCommon('paymentPending'), error: false } : null);

  const isLoading = stars.isLoading || methods.isLoading;
  const choose = (o: PaymentOption) =>
    setChoice({ optionKey: o.key, productId: defaultOffer(o.offers)?.productId ?? '' });

  return (
    <div className={screen.screen}>
      <h1 className={screen.title}>{tPlans('title')}</h1>

      {renewal && sub && (
        <p className={screen.notice}>
          {t(ACTIVE_NOTICE_KEYS[renewal.kind], { plan: planName(subscriptionPlan(sub)), date: date(renewal.until) })}
        </p>
      )}

      {isLoading && <TelegramScreenState kind="loading" />}
      {!isLoading && stars.isError && options.length === 0 && (
        <TelegramScreenState
          kind="error"
          message={t('loadFailed')}
          onRetry={() => stars.refetch()}
        />
      )}
      {!isLoading && !stars.isError && options.length === 0 && <p className={screen.hint}>{t('empty')}</p>}

      {!isLoading && option && offer && (
        <>
          <section
            className={screen.section}
            aria-labelledby="payment-method-title"
          >
            <h2
              id="payment-method-title"
              className={screen.sectionTitle}
            >
              {t('methodTitle')}
            </h2>
            <div
              className={styles.options}
              role="radiogroup"
              aria-labelledby="payment-method-title"
            >
              {options.map((o) => (
                <label
                  key={o.key}
                  className={clsx(styles.option, o === option && styles.optionActive)}
                >
                  <input
                    type="radio"
                    name="payment-method"
                    checked={o === option}
                    onChange={() => choose(o)}
                    className={styles.radio}
                  />
                  <span className={styles.optionText}>
                    <span className={styles.optionLabel}>{o.kind === 'stars' ? t('starsMethod') : o.method.label}</span>
                    <span className={styles.optionHint}>{optionHint(o)}</span>
                  </span>
                  {o.kind === 'stars' ? (
                    <span
                      className={styles.starIcon}
                      aria-hidden
                    >
                      ⭐
                    </span>
                  ) : (
                    <PaymentMethodIcon
                      src={o.method.icon}
                      height={20}
                      className={styles.methodIcon}
                    />
                  )}
                </label>
              ))}
            </div>
          </section>

          <section
            className={screen.section}
            aria-labelledby="plan-title"
          >
            <h2
              id="plan-title"
              className={screen.sectionTitle}
            >
              {t('planTitle')}
            </h2>
            <div
              className={styles.options}
              role="radiogroup"
              aria-labelledby="plan-title"
            >
              {option.offers.map((o) => (
                <label
                  key={o.productId}
                  className={clsx(styles.option, o === offer && styles.optionActive)}
                >
                  <input
                    type="radio"
                    name="plan"
                    checked={o === offer}
                    onChange={() => setChoice({ optionKey: option.key, productId: o.productId })}
                    className={styles.radio}
                  />
                  <span className={styles.optionLabel}>
                    {tPlans(`${o.plan}.title`)} · {tMethods(PERIOD_KEYS[o.periodMonths])}
                  </span>
                  {isLocked(o) && <span className={styles.badge}>{tCard('currentPlan')}</span>}
                  <span className={styles.price}>{price(option, o)}</span>
                </label>
              ))}
            </div>
            <p className={screen.hint}>{planCopy[offer.plan].subtitle}</p>
            <PlanFeatures features={planCopy[offer.plan].points} />
            {isLocked(offer) && renewal?.kind === 'renewing' && <p className={screen.hint}>{tCard('cancelHint')}</p>}
            {canBuy && option.kind === 'stars' && (
              <p className={screen.hint}>{t('renewalShort', { period: perPeriod(offer) })}</p>
            )}
          </section>
        </>
      )}

      {shownNotice && (
        <p
          className={clsx(screen.notice, shownNotice.error && screen.danger)}
          role={shownNotice.error ? 'alert' : 'status'}
        >
          {shownNotice.text}
        </p>
      )}

      <PaymentUnavailableModal
        method={external.unavailable}
        onClose={external.close}
      />
    </div>
  );
}

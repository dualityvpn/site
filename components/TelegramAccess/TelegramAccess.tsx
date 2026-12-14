'use client';

import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import QrCode from '@/components/QrCode/QrCode';
import VpnClientGuide from '@/components/VpnClientGuide/VpnClientGuide';
import TelegramScreenState from '@/components/TelegramScreenState/TelegramScreenState';
import CopyField from '@/components/CopyField/CopyField';
import RegenerateLink from '@/components/RegenerateLink/RegenerateLink';
import RedeemCode from '@/components/RedeemCode/RedeemCode';
import { useSubscriptionInfo } from '@/lib/hooks/useTelegramSubscription';
import { useMainButton } from '@/lib/hooks/useTelegramButtons';
import { usePaymentPending } from '@/lib/hooks/usePaymentPending';
import { MINI_APP_ROUTES } from '@/lib/telegram/webapp';
import { planRenewal, subscriptionPlan } from '@/lib/telegram/subscription';
import { useFormatDate } from '@/lib/hooks/useFormatDate';
import { usePlanName } from '@/lib/hooks/usePlanName';
import { formatBytes } from '@/lib/pricing/format';
import { Plan } from '@/lib/types/profile';
import screen from '@/styles/telegram-screen.module.scss';
import styles from './TelegramAccess.module.scss';

const RENEWAL_STATUS_KEYS = { renewing: 'renewsOn', ending: 'endsOn', store: 'activeUntil' } as const;
const RENEWAL_HINT_KEYS = { renewing: 'cancelHint', ending: null, store: 'storeManaged' } as const;

export default function TelegramAccess() {
  const t = useTranslations('TelegramMiniApp.access');
  const tCard = useTranslations('PlanCard');
  const tCommon = useTranslations('TelegramMiniApp.common');
  const planName = usePlanName();
  const date = useFormatDate();
  const locale = useLocale();
  const router = useRouter();
  const { data: sub, isLoading, isError, refetch } = useSubscriptionInfo();

  const level = sub ? subscriptionPlan(sub) : null;
  const renewal = sub ? planRenewal(sub.plan) : null;
  // Free, data-package and cancelled Stars accounts can (re)subscribe.
  const { pending } = usePaymentPending();
  // A payment made in this session that is not granted yet: wait, don't sell again.
  const awaitingPlan = pending && (level === Plan.Free || level === Plan.Package);
  useMainButton({
    text: t('buyPlan'),
    onClick: () => router.push(MINI_APP_ROUTES.plans),
    visible: !awaitingPlan && (level === Plan.Free || level === Plan.Package || renewal?.kind === 'ending'),
  });

  if (isLoading) return <TelegramScreenState kind="loading" />;
  if (isError || !sub || !level) {
    return (
      <TelegramScreenState
        kind="error"
        message={t('loadFailed')}
        onRetry={() => refetch()}
      />
    );
  }

  const gb = (bytes: number) => formatBytes(bytes, locale);

  const { plan, usage } = sub;
  const planStatusText = (): string | null => {
    if (plan.is_lifetime) return t('lifetime');
    if (renewal) return tCard(RENEWAL_STATUS_KEYS[renewal.kind], { date: date(renewal.until) });
    return level === Plan.Free ? t('freeStatus') : null;
  };
  const planStatus = planStatusText();
  const hintKey = renewal && RENEWAL_HINT_KEYS[renewal.kind];

  return (
    <div className={screen.screen}>
      <h1 className={screen.title}>{t('title')}</h1>

      <section className={screen.section}>
        <div className={screen.row}>
          <span className={screen.hint}>{t('plan')}</span>
          <span className={styles.value}>{planName(level)}</span>
        </div>
        {awaitingPlan && <p className={screen.notice}>{tCommon('paymentPending')}</p>}
        {!awaitingPlan && planStatus && <p className={screen.hint}>{planStatus}</p>}
        {hintKey && <p className={screen.hint}>{tCard(hintKey)}</p>}
      </section>

      <section className={screen.section}>
        <h2 className={screen.sectionTitle}>{t('usage')}</h2>
        <p className={screen.hint}>
          {usage.max_usage === null
            ? t('usedUnlimited', { used: gb(usage.current_usage) })
            : t('usedOfLimit', { used: gb(usage.current_usage), limit: gb(usage.max_usage) })}
        </p>
        {usage.next_reset && <p className={screen.hint}>{t('resetsOn', { date: date(usage.next_reset) })}</p>}
        {usage.is_suspended && <p className={clsx(screen.notice, screen.danger)}>{t('suspended')}</p>}
      </section>

      <RedeemCode />

      <section className={screen.section}>
        <h2 className={screen.sectionTitle}>{t('linkTitle')}</h2>
        <p className={screen.hint}>{t('linkHint')}</p>
        <CopyField
          value={sub.subscription_url_xray_json}
          label={t('linkTitle')}
        />
        <QrCode
          value={sub.subscription_url_xray_json}
          label={t('qrLabel')}
        />
      </section>

      <VpnClientGuide subscription={sub} />

      <RegenerateLink />
    </div>
  );
}

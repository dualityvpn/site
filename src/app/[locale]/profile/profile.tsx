'use client';

import { useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { useLogOut, useProfile, useProfileLimits } from '@/lib/hooks/useProfile';
import { useFormatDate } from '@/lib/hooks/useFormatDate';
import { usePlanName } from '@/lib/hooks/usePlanName';
import { useRedeemCodeForm } from '@/lib/hooks/useRedeemCodeForm';
import { canSelectPlan, planFromProfile } from '@/lib/utils/profile';
import { parseUtc } from '@/lib/utils/date';
import { formatBytes } from '@/lib/pricing/format';
import { DOWNLOAD_LINKS } from '@/lib/config/config';
import { googlePlayFrom } from '@/lib/download/store-links';
import { CODE_MAX_LENGTH } from '@/lib/types/code';
import { Plan, type GetProfileLimits, type GetProfileResponseItem } from '@/lib/types/profile';
import AccountPage from '@/components/AccountPage/AccountPage';
import Card from '@/ui/Card/Card';
import Button from '@/ui/Button/Button';
import ButtonLink from '@/ui/Button/ButtonLink';
import InputField from '@/ui/Input/InputField';
import account from '@/styles/account.module.scss';
import styles from './profile.module.scss';

// The account overview (/profile): the plan, today's data, the apps; then the sign-in details and the code field.
export default function Profile() {
  const t = useTranslations('Account.profile');
  const tMenu = useTranslations('Account.menu');
  const { data: profile, isLoading: isProfileLoading, error: profileError } = useProfile();
  const { data: limits } = useProfileLimits();
  const { logOut, isPending: isLoggingOut } = useLogOut();
  const plan = planFromProfile(profile, limits);

  const state = (text: string) => (
    <AccountPage title={t('title')}>
      <p className={account.state}>{text}</p>
    </AccountPage>
  );
  if (isProfileLoading) return state(t('loading'));
  if (profileError) return state(t('loadFailed'));
  if (!profile || !plan) return state(t('empty'));

  return (
    <AccountPage title={t('title')}>
      <div className={styles.cards}>
        <PlanCard
          plan={plan}
          status={profile.status}
        />
        <DataCard
          plan={plan}
          limits={limits ?? null}
        />
        <AppsCard />
      </div>

      <Card
        theme="white"
        className={account.rows}
      >
        <Row
          label={t('email')}
          value={<span className={styles.email}>{profile.email}</span>}
          action={
            <Link
              href="/profile/email"
              className={styles.action}
            >
              {t('change')}
            </Link>
          }
        />
        <Row
          label={t('password')}
          value="••••••••"
          action={
            <Link
              href="/profile/password"
              className={styles.action}
            >
              {t('change')}
            </Link>
          }
        />
        <CodeRow />
      </Card>

      <div className={styles.links}>
        <button
          type="button"
          className={styles.quiet}
          disabled={isLoggingOut}
          onClick={logOut}
        >
          {isLoggingOut ? tMenu('loggingOut') : tMenu('logOut')}
        </button>
        <Link
          href="/profile/delete"
          className={styles.danger}
        >
          {t('deleteAccount')}
        </Link>
      </div>
    </AccountPage>
  );
}

function Row({ label, value, action }: { label: string; value: ReactNode; action?: ReactNode }) {
  return (
    <div className={account.row}>
      <div className={styles.rowText}>
        <span className={account.hint}>{label}</span>
        <span className={styles.value}>{value}</span>
      </div>
      {action}
    </div>
  );
}

// The plan and, for a paid plan, until when; a plan that can go higher gets the way to the plans page.
function PlanCard({ plan, status }: { plan: Plan; status: GetProfileResponseItem['status'] }) {
  const t = useTranslations('Account.profile');
  const tCard = useTranslations('PlanCard');
  const planName = usePlanName();
  const formatDate = useFormatDate();

  const detail = status.is_lifetime
    ? t('lifetime')
    : status.active_until
      ? tCard('activeUntil', { date: formatDate(status.active_until) })
      : null;

  return (
    <Card
      theme="gray"
      className={styles.card}
    >
      <span className={account.hint}>{t('plan')}</span>
      <span className={styles.big}>{planName(plan)}</span>
      <div className={styles.cardFoot}>
        {detail ? (
          <span className={account.hint}>{detail}</span>
        ) : (
          canSelectPlan(plan, Plan.Premium) && (
            <ButtonLink
              href="/profile/plans"
              theme="black"
              size="xsmall"
            >
              {t('upgrade')}
            </ButtonLink>
          )
        )}
      </div>
    </Card>
  );
}

// What is left of the data allowance (the free plan's day, a data package), or no limit on a paid plan.
function DataCard({ plan, limits }: { plan: Plan; limits: GetProfileLimits | null }) {
  const t = useTranslations('Account.profile');
  const locale = useLocale();
  const format = useFormatter();
  const unlimited = plan === Plan.Basic || plan === Plan.Premium || limits?.limits.max_usage === null;
  const usage = limits?.limits;

  const allowance = !unlimited && usage && usage.max_usage ? { ...usage, max_usage: usage.max_usage } : null;
  const left = allowance ? Math.max(0, allowance.max_usage - allowance.current_usage) : null;

  return (
    <Card
      theme="gray"
      className={styles.card}
    >
      <span className={account.hint}>{plan === Plan.Free ? t('leftToday') : t('dataLeft')}</span>
      <span className={styles.big}>{unlimited ? t('noLimit') : left === null ? '—' : formatBytes(left, locale)}</span>
      {allowance && left !== null && (
        <div className={styles.cardFoot}>
          <div
            className={styles.meter}
            role="meter"
            aria-label={t('dataLeft')}
            aria-valuemin={0}
            aria-valuemax={allowance.max_usage}
            aria-valuenow={left}
          >
            <div
              className={styles.meterFill}
              style={{ width: `${Math.round((left / allowance.max_usage) * 100)}%` }}
            />
          </div>
          {allowance.next_reset && (
            <span className={styles.small}>
              {t('resets', { when: format.relativeTime(parseUtc(allowance.next_reset), new Date()) })}
            </span>
          )}
        </div>
      )}
    </Card>
  );
}

// The apps: the App Store (iPhone), Google Play (Android) and the download page (Mac and the rest).
function AppsCard() {
  const t = useTranslations('Account.profile');
  const stores = [
    { label: t('iphone'), href: DOWNLOAD_LINKS.iosAppStore },
    { label: t('android'), href: googlePlayFrom('account') },
  ].filter((store): store is { label: string; href: string } => store.href !== undefined);

  return (
    <Card
      theme="black"
      className={styles.card}
    >
      <span className={styles.appsLabel}>{t('apps')}</span>
      <span className={styles.big}>{t('getApp')}</span>
      <div className={clsx(styles.cardFoot, styles.pills)}>
        {stores.map((store) => (
          <a
            key={store.label}
            href={store.href}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.pill}
          >
            {store.label}
          </a>
        ))}
        <Link
          href="/download"
          className={clsx(styles.pill, styles.pillOutline)}
        >
          {t('mac')}
        </Link>
      </div>
    </Card>
  );
}

// "Enter a code": the row opens the shared code form (lib/hooks/useRedeemCodeForm).
function CodeRow() {
  const t = useTranslations('Account.profile');
  const tCode = useTranslations('Code');
  const [open, setOpen] = useState(false);
  const { field, onSubmit, canSubmit, outcome } = useRedeemCodeForm();

  return (
    <div className={account.row}>
      <div className={styles.rowText}>
        <span className={account.hint}>{t('code')}</span>
        {open ? (
          <form
            className={styles.codeForm}
            onSubmit={onSubmit}
          >
            <InputField
              compact
              className={styles.codeField}
              aria-label={tCode('Title')}
              placeholder={tCode('Placeholder')}
              maxLength={CODE_MAX_LENGTH}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              autoFocus
              {...field}
            />
            <Button
              type="submit"
              theme="black"
              size="xsmall"
              disabled={!canSubmit}
            >
              {tCode('Redeem')}
            </Button>
          </form>
        ) : (
          <span className={styles.value}>{t('codeHint')}</span>
        )}
        {open && outcome && (
          <p
            role="status"
            className={outcome.kind === 'error' ? account.error : account.text}
          >
            {outcome.text}
          </p>
        )}
      </div>
      {!open && (
        <button
          type="button"
          className={styles.action}
          onClick={() => setOpen(true)}
        >
          {t('enter')}
        </button>
      )}
    </div>
  );
}

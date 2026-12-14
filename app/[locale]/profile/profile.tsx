'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useProfile, useProfileLimits } from '@/lib/hooks/useProfile';
import InputField from '@/ui/Input/InputField';
import { planFromProfile } from '@/lib/utils/profile';

import styles from './profile.module.scss';

export default function Profile() {
  const t = useTranslations('Account.profile');
  const { data: profile, isLoading: isProfileLoading, error: profileError } = useProfile();

  const { data: limits } = useProfileLimits();
  const plan = planFromProfile(profile, limits);

  if (isProfileLoading) {
    return <div className={styles.state}>{t('loading')}</div>;
  }

  if (profileError) {
    return <div className={styles.state}>{t('loadFailed')}</div>;
  }

  if (!profile) {
    return <div className={styles.state}>{t('empty')}</div>;
  }

  return (
    <div className={styles.root}>
      {/* EMAIL */}
      <div className={styles.section}>
        <label className={styles.label}>{t('email')}</label>
        <InputField
          value={profile.email}
          disabled
          className={styles.input}
        />
        <Link
          href="/profile/email"
          className={styles.linkButton}
        >
          {t('changeEmail')}
        </Link>
      </div>

      {/* PASSWORD (masked, only link to change page) */}
      <div className={styles.section}>
        <label className={styles.label}>{t('password')}</label>
        <InputField
          value="••••••••••••••••"
          type="password"
          disabled
          className={styles.input}
        />
        <Link
          href="/profile/password"
          className={styles.linkButton}
        >
          {t('changePassword')}
        </Link>
      </div>

      {/* PLAN (optional, if you want to show it) */}
      {plan && (
        <div className={styles.section}>
          <label className={styles.label}>{t('currentPlan')}</label>
          <div className={styles.planBadge}>{plan}</div>
          <Link
            href="/profile/plans"
            className={styles.linkButton}
          >
            {t('managePlans')}
          </Link>
        </div>
      )}
    </div>
  );
}

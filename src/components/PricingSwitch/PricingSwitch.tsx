'use client';

import React, { useCallback } from 'react';
import clsx from 'clsx';
import styles from './PricingSwitch.module.scss';
import { useTranslations } from 'next-intl';
import type { BillingCycle } from '@/lib/types/payment';


type Props = {
  value: BillingCycle; // controlled
  onChange: (v: BillingCycle) => void;
  className?: string;
  yearlyBadge?: string; // e.g., "-25%"
  /** small: the compact switch of the account pages. */
  size?: 'regular' | 'small';
};

export default function PricingSwitch({
  value,
  onChange,
  className,
  yearlyBadge = '',
  size = 'regular',
}: Props) {
  const t = useTranslations('Common.billing');
  const setMonthly = useCallback(() => onChange('monthly'), [onChange]);
  const setYearly = useCallback(() => onChange('yearly'), [onChange]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      setMonthly();
    }
    if (e.key === 'ArrowRight') {
      setYearly();
    }
    if (e.key === ' ' || e.key === 'Enter') {
      onChange(value === 'monthly' ? 'yearly' : 'monthly');
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={t('aria')}
      tabIndex={0}
      onKeyDown={onKeyDown}
      className={clsx(styles.switch, size === 'small' && styles.small, className)}
      data-value={value}
    >
      <div
        className={styles.thumb}
        aria-hidden
      />
      <button
        type="button"
        role="radio"
        aria-checked={value === 'monthly'}
        className={clsx(styles.option, value === 'monthly' && styles.active)}
        onClick={setMonthly}
      >
        {t('monthly')}
      </button>

      <button
        type="button"
        role="radio"
        aria-checked={value === 'yearly'}
        className={clsx(styles.option, value === 'yearly' && styles.active)}
        onClick={setYearly}
      >
        <span>{t('yearly')}</span>
        {yearlyBadge && <span className={styles.badge}>{yearlyBadge}</span>}
      </button>
    </div>
  );
}

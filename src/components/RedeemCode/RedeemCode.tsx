'use client';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Button from '@/ui/Button/Button';
import { useRedeemCodeForm } from '@/lib/hooks/useRedeemCodeForm';
import { CODE_MAX_LENGTH } from '@/lib/types/code';
import screen from '@/styles/telegram-screen.module.scss';

// One field for a voucher key, a referral code or a promo code: user-api tells them apart.
export default function RedeemCode() {
  const t = useTranslations('Code');
  const { field, onSubmit, canSubmit, outcome } = useRedeemCodeForm();

  return (
    <section className={screen.section}>
      <h2 className={screen.sectionTitle}>{t('Title')}</h2>
      <p className={screen.hint}>{t('Description')}</p>
      <form
        className={screen.row}
        onSubmit={onSubmit}
      >
        <input
          className={screen.field}
          aria-label={t('Title')}
          placeholder={t('Placeholder')}
          maxLength={CODE_MAX_LENGTH}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          {...field}
        />
        <Button
          type="submit"
          theme="black"
          className={screen.smallButton}
          disabled={!canSubmit}
        >
          {t('Redeem')}
        </Button>
      </form>
      {outcome && <p className={clsx(screen.notice, outcome.kind === 'error' && screen.danger)}>{outcome.text}</p>}
    </section>
  );
}

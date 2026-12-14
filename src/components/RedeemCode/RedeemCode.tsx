'use client';

import clsx from 'clsx';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import Button from '@/ui/Button/Button';
import { useRedeemCode } from '@/lib/hooks/useTelegramSubscription';
import { useFormatDate } from '@/lib/hooks/useFormatDate';
import { usePlanName } from '@/lib/hooks/usePlanName';
import { haptic } from '@/lib/telegram/webapp';
import { codeErrorKey } from '@/lib/utils/code';
import { accessLevelPlan } from '@/lib/utils/profile';
import { CODE_MAX_LENGTH, redeemCodeSchema, type RedeemCodeValues, type RedeemedCode } from '@/lib/types/code';
import screen from '@/styles/telegram-screen.module.scss';

// One field for a voucher key, a referral code or a promo code: user-api tells them apart.
export default function RedeemCode() {
  const t = useTranslations('Code');
  const tCommon = useTranslations('TelegramMiniApp.common');
  const planName = usePlanName();
  const date = useFormatDate();
  const redeem = useRedeemCode();
  const { register, handleSubmit, reset, watch } = useForm<RedeemCodeValues>({
    resolver: zodResolver(redeemCodeSchema),
    defaultValues: { code: '' },
  });
  const typed = watch('code').trim() !== '';

  const onSubmit = ({ code }: RedeemCodeValues) =>
    redeem.mutate(code, {
      onSuccess: () => {
        haptic('success');
        reset();
      },
      onError: () => haptic('error'),
    });

  const redeemedText = (redeemed: RedeemedCode) =>
    redeemed.kind === 'voucher'
      ? t('Voucher.Redeemed', {
          plan: planName(accessLevelPlan(redeemed.access_level)),
          date: date(redeemed.access_until),
        })
      : t('Referral.Applied');
  const errorKey = redeem.isError ? codeErrorKey(redeem.error) : null;

  return (
    <section className={screen.section}>
      <h2 className={screen.sectionTitle}>{t('Title')}</h2>
      <p className={screen.hint}>{t('Description')}</p>
      <form
        className={screen.row}
        onSubmit={handleSubmit(onSubmit)}
      >
        <input
          className={screen.field}
          aria-label={t('Title')}
          placeholder={t('Placeholder')}
          maxLength={CODE_MAX_LENGTH}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          {...register('code')}
        />
        <Button
          type="submit"
          theme="black"
          className={screen.smallButton}
          disabled={!typed || redeem.isPending}
        >
          {t('Redeem')}
        </Button>
      </form>
      {redeem.isSuccess && <p className={screen.notice}>{redeemedText(redeem.data.redeemed)}</p>}
      {redeem.isError && (
        <p className={clsx(screen.notice, screen.danger)}>{errorKey ? t(`Error.${errorKey}`) : tCommon('error')}</p>
      )}
    </section>
  );
}

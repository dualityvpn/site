'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useRedeemCode } from '@/lib/hooks/useTelegramSubscription';
import { useFormatDate } from '@/lib/hooks/useFormatDate';
import { usePlanName } from '@/lib/hooks/usePlanName';
import { haptic } from '@/lib/telegram/webapp';
import { codeErrorKey } from '@/lib/utils/code';
import { accessLevelPlan } from '@/lib/utils/profile';
import { redeemCodeSchema, type RedeemCodeValues, type RedeemedCode } from '@/lib/types/code';

/** What the last redemption ended with, in the words of the `Code` messages. */
export type RedeemOutcome = { kind: 'success' | 'error'; text: string };

/**
 * The "Enter a code" form: one field for a voucher key, a referral code or a promo code (user-api tells
 * them apart). Shared by the Mini App (components/RedeemCode) and the account page; each draws it its way.
 */
export function useRedeemCodeForm() {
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

  const onSubmit = handleSubmit(({ code }: RedeemCodeValues) =>
    redeem.mutate(code, {
      onSuccess: () => {
        haptic('success');
        reset();
      },
      onError: () => haptic('error'),
    }),
  );

  const redeemedText = (redeemed: RedeemedCode) =>
    redeemed.kind === 'voucher'
      ? t('Voucher.Redeemed', {
          plan: planName(accessLevelPlan(redeemed.access_level)),
          date: date(redeemed.access_until),
        })
      : t('Referral.Applied');

  const errorText = (): string => {
    const errorKey = codeErrorKey(redeem.error);
    return errorKey ? t(`Error.${errorKey}`) : tCommon('error');
  };

  const outcome: RedeemOutcome | null = redeem.isSuccess
    ? { kind: 'success', text: redeemedText(redeem.data.redeemed) }
    : redeem.isError
      ? { kind: 'error', text: errorText() }
      : null;

  return {
    field: register('code'),
    onSubmit,
    canSubmit: typed && !redeem.isPending,
    outcome,
  };
}

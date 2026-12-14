'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Button from '@/ui/Button/Button';
import ConfirmationModal from '@/components/ConfirmationModal/ConfirmationModal';
import { useRotateSubscription } from '@/lib/hooks/useTelegramSubscription';
import { haptic } from '@/lib/telegram/webapp';
import screen from '@/styles/telegram-screen.module.scss';

// New subscription URL, after a confirmation; the old one stops working everywhere.
export default function RegenerateLink() {
  const t = useTranslations('TelegramMiniApp.access');
  const tCommon = useTranslations('TelegramMiniApp.common');
  const rotate = useRotateSubscription();
  const [confirming, setConfirming] = useState(false);

  const doRotate = () => {
    setConfirming(false);
    rotate.mutate(undefined, {
      onSuccess: () => haptic('success'),
      onError: () => haptic('error'),
    });
  };

  return (
    <section className={screen.section}>
      <h2 className={screen.sectionTitle}>{t('regenerate')}</h2>
      <p className={screen.hint}>{t('regenerateHint')}</p>
      {rotate.isSuccess && (
        <p className={screen.notice}>
          {rotate.data.credentials_not_revoked > 0 ? t('regeneratePartial') : t('regenerateDone')}
        </p>
      )}
      {rotate.isError && <p className={clsx(screen.notice, screen.danger)}>{t('regenerateFailed')}</p>}
      <Button
        theme="white"
        size="small"
        disabled={rotate.isPending}
        onClick={() => setConfirming(true)}
      >
        {rotate.isPending ? t('regenerating') : t('regenerate')}
      </Button>
      <ConfirmationModal
        isOpen={confirming}
        title={t('regenerateConfirmTitle')}
        message={t('regenerateConfirmText')}
        confirmText={t('regenerate')}
        cancelText={tCommon('cancel')}
        variant="danger"
        onConfirm={doRotate}
        onCancel={() => setConfirming(false)}
      />
    </section>
  );
}

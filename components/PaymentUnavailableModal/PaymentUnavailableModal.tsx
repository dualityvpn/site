'use client';

import { useTranslations } from 'next-intl';
import ConfirmationModal from '@/components/ConfirmationModal/ConfirmationModal';
import { SUPPORT_EMAIL } from '@/lib/config/config';
import type { PaymentMethodOffer } from '@/lib/types/payment';

// A payment method that cannot be paid with yet: nothing was charged, the way to support.
export default function PaymentUnavailableModal({
  method,
  onClose,
}: {
  method: PaymentMethodOffer | null;
  onClose: () => void;
}) {
  const t = useTranslations('PaymentMethods');
  if (!method) return null;

  const contactSupport = () => {
    if (SUPPORT_EMAIL) window.location.href = `mailto:${SUPPORT_EMAIL}`;
    onClose();
  };
  return (
    <ConfirmationModal
      isOpen
      title={t('unavailableTitle')}
      message={
        SUPPORT_EMAIL
          ? t('unavailableTextEmail', { method: method.label, email: SUPPORT_EMAIL })
          : t('unavailableText', { method: method.label })
      }
      confirmText={SUPPORT_EMAIL ? t('contactSupport') : t('close')}
      cancelText={t('close')}
      onConfirm={contactSupport}
      onCancel={onClose}
    />
  );
}

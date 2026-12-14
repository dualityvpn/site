'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import Button from '@/ui/Button/Button';
import ConfirmationModal from '@/components/ConfirmationModal/ConfirmationModal';
import { useDeleteAccount } from '@/lib/hooks/useProfile';
import styles from './form.module.scss';

export default function DeleteAccountForm() {
  const t = useTranslations('Account.delete');
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formError, setFormError] = useState<string>('');

  const { mutate: deleteAccount, isPending } = useDeleteAccount();

  const handleDeleteClick = () => {
    setFormError('');
    setIsModalOpen(true);
  };

  const handleConfirmDelete = () => {
    deleteAccount(undefined, {
      onSuccess: () => {
        router.push('/');
      },
      onError: (error) => {
        const errorMessage = typeof error === 'string'
          ? error
          : error?.message || error?.error || t('failed');
        setFormError(errorMessage);
        setIsModalOpen(false);
      },
    });
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setFormError('');
  };

  return (
    <div className={styles.root}>
      <h1 className={styles.title}>{t('title')}</h1>

      <div className={styles.warningSection}>
        <h2 className={styles.warningTitle}>{t('warningTitle')}</h2>
        <p className={styles.warningText}>{t('warningIntro')}</p>
        <ul className={styles.warningList}>
          <li>{t('lossAccount')}</li>
          <li>{t('lossData')}</li>
          <li>{t('lossSubscription')}</li>
          <li>{t('lossSession')}</li>
        </ul>
        <p className={styles.warningText}>{t('warningNote')}</p>
      </div>

      {formError && (
        <p role="alert" className={styles.error}>
          {formError}
        </p>
      )}

      <Button
        theme="black"
        size="medium"
        onClick={handleDeleteClick}
        disabled={isPending}
      >
        {t('submit')}
      </Button>

      <ConfirmationModal
        isOpen={isModalOpen}
        title={t('title')}
        message={t('confirmText')}
        confirmText={t('confirm')}
        cancelText={t('cancel')}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancel}
        isLoading={isPending}
        variant="danger"
      />
    </div>
  );
}


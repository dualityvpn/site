'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import AccountPage from '@/components/AccountPage/AccountPage';
import Card from '@/ui/Card/Card';
import Button from '@/ui/Button/Button';
import ConfirmationModal from '@/components/ConfirmationModal/ConfirmationModal';
import { useDeleteAccount } from '@/lib/hooks/useProfile';
import account from '@/styles/account.module.scss';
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
        const errorMessage = typeof error === 'string' ? error : error?.message || error?.error || t('failed');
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
    <AccountPage
      title={t('title')}
      back
    >
      <Card
        theme="white"
        className={account.panel}
      >
        <div className={account.form}>
          <h2 className={styles.warningTitle}>{t('warningTitle')}</h2>
          <p className={account.text}>{t('warningIntro')}</p>
          <ul className={styles.warningList}>
            <li>{t('lossAccount')}</li>
            <li>{t('lossData')}</li>
            <li>{t('lossSubscription')}</li>
            <li>{t('lossSession')}</li>
          </ul>
          <p className={account.text}>{t('warningNote')}</p>

          {formError && (
            <p
              role="alert"
              className={account.error}
            >
              {formError}
            </p>
          )}

          <Button
            theme="black"
            size="xsmall"
            className={account.submit}
            onClick={handleDeleteClick}
            disabled={isPending}
          >
            {t('submit')}
          </Button>
        </div>
      </Card>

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
    </AccountPage>
  );
}

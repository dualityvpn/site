'use client';

import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useChangePassword } from '@/lib/hooks/useProfile';
import { currentPasswordSchema, newPasswordSchema } from '@/lib/types/auth';
import { extractErrorMessage } from '@/lib/utils/auth';
import AccountPage from '@/components/AccountPage/AccountPage';
import Card from '@/ui/Card/Card';
import InputField from '@/ui/Input/InputField';
import Button from '@/ui/Button/Button';
import account from '@/styles/account.module.scss';

const passwordFormSchema = z
  .object({
    currentPassword: currentPasswordSchema,
    newPassword: newPasswordSchema,
    confirmedPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmedPassword, {
    message: 'passwordsMismatch',
    path: ['confirmedPassword'],
  });

type formValues = z.infer<typeof passwordFormSchema>;

const ChangePasswordForm = () => {
  const t = useTranslations('Account');
  const tErrors = useTranslations('FieldErrors');
  const tPassword = useTranslations('PasswordRules');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<formValues>({ resolver: zodResolver(passwordFormSchema) });

  const { mutate: changePassword } = useChangePassword();
  const [formError, setFormError] = useState<string | null>(null);

  const onSubmit = (data: formValues) => {
    setFormError(null);
    changePassword(
      {
        current_password: data.currentPassword,
        new_password: data.newPassword,
        confirm_password: data.confirmedPassword,
      },
      {
        onError: (e: unknown) => {
          setFormError(extractErrorMessage(e, t('password.failed')));
        },
      },
    );
  };
  return (
    <AccountPage
      title={t('password.title')}
      back
    >
      <Card
        theme="white"
        className={account.panel}
      >
        <form
          onSubmit={handleSubmit(onSubmit)}
          className={account.form}
        >
          <InputField
            compact
            label={t('password.current')}
            type="password"
            placeholder={t('password.currentPlaceholder')}
            error={errors.currentPassword?.message && tErrors(errors.currentPassword.message)}
            {...register('currentPassword')}
          />
          <InputField
            compact
            label={t('password.new')}
            type="password"
            placeholder={t('password.newPlaceholder')}
            error={errors.newPassword?.message && tPassword(errors.newPassword.message)}
            {...register('newPassword')}
          />
          <InputField
            compact
            label={t('password.confirm')}
            type="password"
            placeholder={t('password.confirmPlaceholder')}
            error={errors.confirmedPassword?.message && tErrors(errors.confirmedPassword.message)}
            {...register('confirmedPassword')}
          />
          {formError && (
            <p
              role="alert"
              className={account.error}
            >
              {formError}
            </p>
          )}
          <Button
            type={'submit'}
            disabled={isSubmitting}
            size="xsmall"
            className={account.submit}
          >
            {t('update')}
          </Button>
        </form>
      </Card>
    </AccountPage>
  );
};

export default ChangePasswordForm;

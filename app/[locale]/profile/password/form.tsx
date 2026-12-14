'use client';

import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useChangePassword } from '@/lib/hooks/useProfile';
import { currentPasswordSchema, newPasswordSchema } from '@/lib/types/auth';
import { extractErrorMessage } from '@/lib/utils/auth';
import styles from './form.module.scss';
import InputField from '@/ui/Input/InputField';
import Button from '@/ui/Button/Button';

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
    <div className={styles.root}>
      <h1 className={styles.title}>{t('password.title')}</h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className={styles.form}
      >
        <InputField
          label={t('password.current')}
          type="password"
          placeholder={t('password.currentPlaceholder')}
          error={errors.currentPassword?.message && tErrors(errors.currentPassword.message)}
          {...register('currentPassword')}
        />
        <InputField
          label={t('password.new')}
          type="password"
          placeholder={t('password.newPlaceholder')}
          error={errors.newPassword?.message && tPassword(errors.newPassword.message)}
          {...register('newPassword')}
        />
        <InputField
          label={t('password.confirm')}
          type="password"
          placeholder={t('password.confirmPlaceholder')}
          error={errors.confirmedPassword?.message && tErrors(errors.confirmedPassword.message)}
          {...register('confirmedPassword')}
        />
        {formError && (
          <p
            role="alert"
            className={styles.formError}
          >
            {formError}
          </p>
        )}
        <Button
          type={'submit'}
          disabled={isSubmitting}
          size={'medium'}
        >
          {t('update')}
        </Button>
      </form>
    </div>
  );
};

export default ChangePasswordForm;

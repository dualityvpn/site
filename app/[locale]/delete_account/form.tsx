'use client';

import InputField from '@/ui/Input/InputField';

import { z } from 'zod';
import Button from '@/ui/Button/Button';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import styles from './page.module.scss';
import { useRouter } from 'next/navigation';
import { useSignIn } from '@/lib/hooks/useAuth';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useQueryClient } from '@tanstack/react-query';
import { handleAuthSuccess, extractErrorMessage } from '@/lib/utils/auth';
import { currentPasswordSchema, loginEmailSchema } from '@/lib/types/auth';

const schema = z.object({
  email: loginEmailSchema,
  password: currentPasswordSchema,
});

type FormValues = z.infer<typeof schema>;

const DeleteAccountSignInForm = () => {
  const t = useTranslations('Auth');
  const tErrors = useTranslations('FieldErrors');
  const router = useRouter();
  const qc = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const { mutate: signIn } = useSignIn();
  const [formError, setFormError] = useState<string | null>(null);

  const onSubmit = (data: FormValues) => {
    setFormError(null);
    signIn(
      { username: data.email, password: data.password },
      {
        onSuccess: async () => {
          await handleAuthSuccess(qc);
          router.push('/profile/delete');
        },
        onError: (e: unknown) => {
          setFormError(extractErrorMessage(e, t('signIn.failed')));
        },
      },
    );
  };

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(onSubmit)}
    >
      <InputField
        label={t('email')}
        type="email"
        placeholder={t('emailPlaceholder')}
        error={errors.email?.message && tErrors(errors.email.message)}
        className={styles.passwordInput}
        {...register('email')}
      />
      <InputField
        label={t('password')}
        type="password"
        placeholder={t('passwordPlaceholder')}
        error={errors.password?.message && tErrors(errors.password.message)}
        {...register('password')}
      />

      {formError ? (
        <p
          role="alert"
          style={{ color: '#dc2626', marginTop: 8 }}
        >
          {formError}
        </p>
      ) : null}

      <Link
        href={'/forgot-password'}
        className={styles.forgotLink}
      >
        {t('forgotPassword')}
      </Link>

      <Button
        type={'submit'}
        disabled={isSubmitting}
        className={styles.submitButton}
      >
        {t('deleteAccount.submit')}
      </Button>
    </form>
  );
};

export default DeleteAccountSignInForm;

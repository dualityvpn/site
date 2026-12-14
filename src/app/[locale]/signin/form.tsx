'use client';

import InputField from '@/ui/Input/InputField';

import { z } from 'zod';
import Button from '@/ui/Button/Button';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import styles from './form.module.scss';
import { useRouter } from 'next/navigation';
import { useSignIn } from '@/lib/hooks/useAuth';
import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useQueryClient } from '@tanstack/react-query';
import { handleAuthSuccess, extractErrorMessage } from '@/lib/utils/auth';
import SocialAuthButton from '@/components/SocialAuthButton/SocialAuthButton';
import { useSocialAuth } from '@/lib/hooks/useSocialAuth';
import { currentPasswordSchema, loginEmailSchema } from '@/lib/types/auth';

const schema = z.object({
  email: loginEmailSchema,
  password: currentPasswordSchema,
});

type FormValues = z.infer<typeof schema>;

type Props = {
  /** Where to go once signed in: a safe path of this site (lib/utils/return-path.ts). */
  returnTo: string;
};

const SignInForm = ({ returnTo }: Props) => {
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

  const {
    signInWithGoogle,
    signInWithApple,
    isLoading: isSocialLoading,
    error: socialError,
    clearError: clearSocialError,
  } = useSocialAuth(returnTo);

  useEffect(() => {
    if (socialError) {
      setFormError(socialError);
      clearSocialError();
    }
  }, [socialError, clearSocialError]);

  const onSubmit = (data: FormValues) => {
    setFormError(null);
    signIn(
      { username: data.email, password: data.password },
      {
        onSuccess: async () => {
          await handleAuthSuccess(qc);
          router.push(returnTo);
        },
        onError: (e: unknown) => {
          setFormError(extractErrorMessage(e, t('signIn.failed')));
        },
      },
    );
  };

  const isAnyLoading = isSubmitting || isSocialLoading;

  return (
    <div className={styles.formWrapper}>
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
          href={'/restore-password'}
          className={styles.forgotLink}
        >
          {t('forgotPassword')}
        </Link>

        <Button
          type={'submit'}
          disabled={isAnyLoading}
          className={styles.submitButton}
        >
          {t('signIn.submit')}
        </Button>
      </form>

      <div className={styles.separator}>
        <span className={styles.separatorLine} />
        <span className={styles.separatorText}>{t('or')}</span>
        <span className={styles.separatorLine} />
      </div>

      <div className={styles.socialButtons}>
        <SocialAuthButton
          provider="apple"
          onClick={signInWithApple}
          disabled={isAnyLoading}
        />
        <SocialAuthButton
          provider="google"
          onClick={signInWithGoogle}
          disabled={isAnyLoading}
        />
      </div>
    </div>
  );
};

export default SignInForm;

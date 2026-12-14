'use client';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useTranslations } from 'next-intl';

import InputField from '@/ui/Input/InputField';
import Button from '@/ui/Button/Button';
import { LEGAL_PATHS } from '@/lib/config/config';
import { useSignUp } from '@/lib/hooks/useAuth';
import { emailSchema, newPasswordSchema } from '@/lib/types/auth';
import type { SignUpPayload } from '@/lib/types/auth';
import { extractErrorMessage } from '@/lib/utils/auth';
import { withReturnPath } from '@/lib/utils/return-path';

import styles from './form.module.scss';
import Link from 'next/link';
import Checkbox from '@/ui/Checkbox/Checkbox';

// The messages are keys of FieldErrors in i18n/messages.json (PasswordRules for the password).
const schema = z
  .object({
    email: emailSchema,
    password: newPasswordSchema,
    confirmPassword: z.string(),
    acceptTos: z.literal(true, 'acceptTos'),
    acceptPrivacy: z.literal(true, 'acceptPrivacy'),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'passwordsMismatch',
    path: ['confirmPassword'],
  });

type FormValues = z.infer<typeof schema>;

type Props = {
  /** Handed on to sign-in (`/signin?next=`): a safe path of this site, or none. */
  returnPath?: string;
};

export default function SignUpForm({ returnPath }: Props) {
  const router = useRouter();
  const t = useTranslations('Auth');
  const tErrors = useTranslations('FieldErrors');
  const tPassword = useTranslations('PasswordRules');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const { mutate: signUp, isPending } = useSignUp();
  const [formError, setFormError] = useState<string | null>(null);

  const onSubmit = (data: FormValues) => {
    setFormError(null);

    // Map Zod form values → strict SignUpPayload
    const payload: SignUpPayload = {
      email: data.email,
      password: data.password,
      is_accepted_tos: data.acceptTos,
      is_accepted_privacy_policy: data.acceptPrivacy,
      first_name: null, // optional (adjust if you collect it)
      last_name: null, // optional
      device: null, // optional: add { device_id, platform: 'apple' | 'google' } if you have it
    };

    signUp(payload, {
      onSuccess: () => {
        // If backend returns tokens you could also route straight to /profile
        router.push(withReturnPath('/signin', returnPath));
      },
      onError: (e: unknown) => {
        setFormError(extractErrorMessage(e, t('signUp.failed')));
      },
    });
  };

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <InputField
        label={t('email')}
        type="email"
        placeholder={t('emailPlaceholder')}
        error={errors.email?.message && tErrors(errors.email.message)}
        className={styles.input}
        autoComplete="email"
        {...register('email')}
      />

      <InputField
        label={t('password')}
        type="password"
        placeholder={t('signUp.passwordPlaceholder')}
        error={errors.password?.message && tPassword(errors.password.message)}
        className={styles.input}
        autoComplete="new-password"
        {...register('password')}
      />

      <InputField
        label={t('signUp.confirmPassword')}
        type="password"
        placeholder={t('signUp.confirmPlaceholder')}
        error={errors.confirmPassword?.message && tErrors(errors.confirmPassword.message)}
        autoComplete="new-password"
        {...register('confirmPassword')}
      />

      <Checkbox
        {...register('acceptTos')}
        className={styles.checkboxFirst}
      >
        <span>
          {t.rich('signUp.acceptTos', {
            link: (chunks) => (
              <Link
                href={LEGAL_PATHS.tos}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
              >
                {chunks}
              </Link>
            ),
          })}
        </span>
      </Checkbox>
      {errors.acceptTos?.message && (
        <p
          role="alert"
          className={styles.formError}
        >
          {tErrors(errors.acceptTos.message)}
        </p>
      )}

      <Checkbox
        {...register('acceptPrivacy')}
        className={styles.checkboxSecond}
      >
        <span>
          {t.rich('signUp.acceptPrivacy', {
            link: (chunks) => (
              <Link
                className={styles.link}
                href={LEGAL_PATHS.privacy}
                target="_blank"
                rel="noopener noreferrer"
              >
                {chunks}
              </Link>
            ),
          })}
        </span>
      </Checkbox>
      {errors.acceptPrivacy?.message && (
        <p
          role="alert"
          className={styles.formError}
        >
          {tErrors(errors.acceptPrivacy.message)}
        </p>
      )}

      {formError && (
        <p
          role="alert"
          className={styles.formError}
        >
          {formError}
        </p>
      )}

      <Button
        type="submit"
        disabled={isSubmitting || isPending}
        className={styles.submitButton}
        aria-busy={isSubmitting || isPending}
      >
        {isSubmitting || isPending ? t('signUp.submitting') : t('signUp.submit')}
      </Button>
    </form>
  );
}

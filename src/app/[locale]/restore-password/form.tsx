'use client';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import InputField from '@/ui/Input/InputField';
import Button from '@/ui/Button/Button';
import { useRestorePassword } from '@/lib/hooks/useAuth';
import { extractErrorMessage } from '@/lib/utils/auth';
import { loginEmailSchema } from '@/lib/types/auth';
import styles from './form.module.scss';

const schema = z.object({
  email: loginEmailSchema,
});

type FormValues = z.infer<typeof schema>;

const RestorePasswordForm = () => {
  const t = useTranslations('Auth');
  const tErrors = useTranslations('FieldErrors');
  const [isSuccess, setIsSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const { mutate: restorePassword } = useRestorePassword();

  const onSubmit = (data: FormValues) => {
    setFormError(null);

    restorePassword(
      { email: data.email },
      {
        onSuccess: () => {
          setIsSuccess(true);
        },
        onError: (e: unknown) => {
          // Generic error message for security
          setFormError(extractErrorMessage(e, t('restore.failed')));
        },
      },
    );
  };

  if (isSuccess) {
    return (
      <div className={styles.successMessage}>
        <h3>{t('restore.sentTitle')}</h3>
        <p>{t('restore.sentText')}</p>
        <p className={styles.hint}>{t('restore.sentHint')}</p>
      </div>
    );
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <p className={styles.description}>{t('restore.intro')}</p>

      <InputField
        label={t('email')}
        type="email"
        placeholder={t('restore.emailPlaceholder')}
        error={errors.email?.message && tErrors(errors.email.message)}
        autoComplete="email"
        {...register('email')}
        className={styles.input}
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
        type="submit"
        disabled={isSubmitting}
        className={styles.submitButton}
        aria-busy={isSubmitting}
      >
        {isSubmitting ? t('restore.sending') : t('restore.submit')}
      </Button>
    </form>
  );
};

export default RestorePasswordForm;

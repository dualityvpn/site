'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { useChangeEmail } from '@/lib/hooks/useProfile';
import InputField from '@/ui/Input/InputField';
import Button from '@/ui/Button/Button';
import { emailSchema } from '@/lib/types/auth';
import styles from './form.module.scss';

const emailFormSchema = z.object({
  email: emailSchema,
});

type formValues = z.infer<typeof emailFormSchema>;

const ChangeEmailForm = () => {
  const t = useTranslations('Account');
  const tErrors = useTranslations('FieldErrors');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<formValues>({ resolver: zodResolver(emailFormSchema) });

  const { mutate: changeEmail } = useChangeEmail();
  const onSubmit = (data: formValues) => {
    changeEmail(data);
  };

  return (
    <div className={styles.root}>
      <h1 className={styles.title}>{t('email.title')}</h1>
      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        <InputField
          label={t('email.label')}
          type="email"
          placeholder={t('email.placeholder')}
          error={errors.email?.message && tErrors(errors.email.message)}
          {...register('email')}
        />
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

export default ChangeEmailForm;

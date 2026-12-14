'use client';

import Card from '@/ui/Card/Card';
import Button from '@/ui/Button/Button';
import InputField from '@/ui/Input/InputField';
import TextAreaField from '@/ui/Input/TextAreaField';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import styles from './ContactUsForm.module.scss';

import { useSendForm } from '@/lib/hooks/useSendForm';

// The messages are keys of ContactPage.errors in i18n/messages.json.
const schema = z.object({
  name: z.string().min(2, 'name'),
  email: z.email('email'),
  message: z.string().min(10, 'messageShort').max(2000, 'messageLong'),
});

type FormValues = z.infer<typeof schema>;

const ContactUsForm = () => {
  const t = useTranslations('ContactPage');
  const tErrors = useTranslations('ContactPage.errors');
  const {
    register,
    handleSubmit: rhfSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const {
    handleSubmit: sendContactForm,
    isSubmitting: isSending,
    error: sendError,
    success,
  } = useSendForm('contact');

  const onSubmit = async (data: FormValues) => {
    await sendContactForm({
      name: data.name,
      email: data.email,
      message: data.message,
    });

    if (!sendError) {
      reset();
    }
  };

  return (
    <Card
      theme="gray"
      className={styles.card}
    >
      <form
        className={styles.form}
        onSubmit={rhfSubmit(onSubmit)}
        noValidate
      >
        <h2 className={styles.title}>{t('formTitle')}</h2>

        <InputField
          label={t('yourName')}
          placeholder={t('enterName')}
          error={errors.name?.message && tErrors(errors.name.message)}
          autoComplete="name"
          className={clsx(styles.spacing, styles.input)}
          {...register('name')}
        />

        <InputField
          label={t('emailAddress')}
          type="email"
          placeholder={t('enterEmail')}
          error={errors.email?.message && tErrors(errors.email.message)}
          autoComplete="email"
          className={clsx(styles.spacing, styles.input)}
          {...register('email')}
        />

        <TextAreaField
          label={t('yourMessage')}
          placeholder={t('typeMessage')}
          error={errors.message?.message && tErrors(errors.message.message)}
          className={clsx(styles.input)}
          {...register('message')}
        />

        {/* Feedback */}
        {sendError && (
          <p
            role="alert"
            className={styles.error}
          >
            {sendError}
          </p>
        )}
        {success && (
          <p
            aria-live="polite"
            className={styles.success}
          >
            {success}
          </p>
        )}

        <Button
          type="submit"
          className={styles.submit}
          disabled={isSubmitting || isSending}
          aria-busy={isSubmitting || isSending}
        >
          {isSubmitting || isSending ? t('submitting') : t('submit')}
        </Button>
      </form>
    </Card>
  );
};

export default ContactUsForm;

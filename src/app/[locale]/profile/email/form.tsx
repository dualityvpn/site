'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { useChangeEmail } from '@/lib/hooks/useProfile';
import AccountPage from '@/components/AccountPage/AccountPage';
import Card from '@/ui/Card/Card';
import InputField from '@/ui/Input/InputField';
import Button from '@/ui/Button/Button';
import { emailSchema } from '@/lib/types/auth';
import account from '@/styles/account.module.scss';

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
    <AccountPage
      title={t('email.title')}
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
            label={t('email.label')}
            type="email"
            placeholder={t('email.placeholder')}
            error={errors.email?.message && tErrors(errors.email.message)}
            {...register('email')}
          />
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

export default ChangeEmailForm;

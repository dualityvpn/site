'use client';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';

import Card from '@/ui/Card/Card';
import InputField from '@/ui/Input/InputField';
import TextAreaField from '@/ui/Input/TextAreaField';
import Button from '@/ui/Button/Button';

import { useSendForm } from '@/lib/hooks/useSendForm';
import type { AbuseFormValues } from '@/lib/types/integrations';

import styles from './page.module.scss';
import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';

// The countries the form accepts: the value sent to support, and the key of its name in
// AbusePage.countries (i18n/messages.json).
const COUNTRIES = ['USA', 'Canada', 'UK', 'Germany'] as const;

// --- Zod schema with "at least one phone" rule. The messages are keys of AbusePage.errors in i18n/messages.json.
const schema = z
  .object({
    firstName: z.string().min(2, 'firstName'),
    lastName: z.string().min(2, 'lastName'),
    email: z.email('email'),
    organization: z.string().min(2, 'organization'),
    organizationRegistrationNumber: z.string().min(2, 'registrationNumber'),
    country: z.enum(COUNTRIES, { message: 'country' }),
    companyPhoneNumber: z.string().optional(),
    mobilePhoneNumber: z.string().optional(),
    message: z.string().min(10, 'message').max(2000, 'messageLong'),
    publicKey: z.string().optional(),
  })
  .refine((v) => Boolean(v.companyPhoneNumber?.trim() || v.mobilePhoneNumber?.trim()), {
    message: 'phone',
    path: ['mobilePhoneNumber'],
  });

type FormValues = z.infer<typeof schema>;

// One instance of the form: its own fields, validation and sending state.
// The page shows the form twice (desktop and mobile layout, one of them hidden by CSS). Each
// layout needs its own instance: with one shared instance the inputs of the hidden layout,
// registered last, were the ones read on submit, so a filled form was sent as empty.
function useAbuseForm() {
  const tErrors = useTranslations('AbusePage.errors');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const { handleSubmit: sendAbuseForm, isSubmitting: isSending, error, success } = useSendForm('abuse');

  const onSubmit = async (v: FormValues) => {
    const payload: AbuseFormValues = {
      firstName: v.firstName,
      lastName: v.lastName,
      email: v.email,
      organization: v.organization,
      organizationRegistrationNumber: v.organizationRegistrationNumber,
      country: v.country,
      companyPhoneNumber: v.companyPhoneNumber ?? '',
      mobilePhoneNumber: v.mobilePhoneNumber ?? '',
      message: v.message,
      publicKey: v.publicKey ?? '',
    };

    if (await sendAbuseForm(payload)) {
      reset();
    }
  };

  // The message of a field's error in the visitor's language, or none.
  const fieldError = (field: keyof FormValues): string | undefined => {
    const key = errors[field]?.message;
    return key ? tErrors(key) : undefined;
  };

  return {
    register,
    errors,
    fieldError,
    submit: handleSubmit(onSubmit),
    busy: isSubmitting || isSending,
    error,
    success,
  };
}

export default function AbuseForm() {
  const t = useTranslations('AbusePage');
  const desktop = useAbuseForm();
  const mobile = useAbuseForm();

  return (
    <section className={styles.section}>
      {/*DESKTOP*/}
      <Card
        theme="black"
        className={styles.outer}
      >
        <div className={styles.inner}>
          {/* Left column (instructions) */}
          <aside className={styles.sidebar}>
            <h1 className={styles.title}>{t('title')}</h1>
            <p>{t('intro')}</p>
            <p>{t('publicationNote')}</p>
            <ol>
              <li>{t('item1')}</li>
              <li>{t('item2')}</li>
              <li>{t('item3')}</li>
            </ol>
            <p>{t('privacyNote')}</p>
          </aside>

          {/* Right column (form) */}
          <Card
            theme="white"
            className={styles.formCard}
          >
            <form
              onSubmit={desktop.submit}
              noValidate
            >
              <div className={styles.fields}>
                <InputField
                  label={t('firstName')}
                  placeholder={t('firstName')}
                  error={desktop.fieldError('firstName')}
                  {...desktop.register('firstName')}
                />
                <InputField
                  label={t('lastName')}
                  placeholder={t('lastName')}
                  error={desktop.fieldError('lastName')}
                  {...desktop.register('lastName')}
                />

                <InputField
                  label={t('email')}
                  type="email"
                  placeholder="name@orgdomain.com"
                  error={desktop.fieldError('email')}
                  {...desktop.register('email')}
                />
                <InputField
                  label={t('organization')}
                  placeholder={t('organization')}
                  error={desktop.fieldError('organization')}
                  {...desktop.register('organization')}
                />

                <InputField
                  label={t('orgRegNumber')}
                  placeholder={t('orgRegNumber')}
                  error={desktop.fieldError('organizationRegistrationNumber')}
                  {...desktop.register('organizationRegistrationNumber')}
                />

                {/* Country select styled to match inputs */}
                <div className={styles.selectField}>
                  <label className={styles.selectLabel}>{t('country')}</label>
                  <div className={styles.selectWrap}>
                    <select
                      className={styles.select}
                      aria-invalid={!!desktop.errors.country}
                      {...desktop.register('country')}
                      defaultValue=""
                    >
                      <option
                        value=""
                        disabled
                      >
                        {t('selectCountry')}
                      </option>
                      {COUNTRIES.map((c) => (
                        <option
                          key={c}
                          value={c}
                        >
                          {t(`countries.${c}`)}
                        </option>
                      ))}
                    </select>
                    <span
                      className={styles.selectChevron}
                      aria-hidden
                    >
                      ▾
                    </span>
                  </div>
                  {desktop.fieldError('country') && <div className={styles.error}>{desktop.fieldError('country')}</div>}
                </div>

                <InputField
                  label={t('companyPhone')}
                  placeholder="+1-541-754-3010"
                  error={desktop.fieldError('companyPhoneNumber')}
                  {...desktop.register('companyPhoneNumber')}
                />
                <InputField
                  label={t('mobilePhone')}
                  placeholder="+1-541-754-3010"
                  error={desktop.fieldError('mobilePhoneNumber')}
                  {...desktop.register('mobilePhoneNumber')}
                />

                <TextAreaField
                  label={t('message')}
                  placeholder={t('messagePlaceholder')}
                  error={desktop.fieldError('message')}
                  className={styles.full}
                  {...desktop.register('message')}
                />

                <InputField
                  label={t('publicKey')}
                  placeholder={t('publicKeyPlaceholder')}
                  error={desktop.fieldError('publicKey')}
                  className={styles.full}
                  {...desktop.register('publicKey')}
                />
              </div>

              {desktop.error && (
                <p
                  role="alert"
                  className={styles.formError}
                >
                  {desktop.error}
                </p>
              )}
              {desktop.success && <p className={styles.formSuccess}>{desktop.success}</p>}

              <Button
                type="submit"
                className={styles.submit}
                disabled={desktop.busy}
                aria-busy={desktop.busy}
              >
                {desktop.busy ? t('submitting') : t('submit')}
              </Button>
            </form>
          </Card>
        </div>
      </Card>

      {/*MOBILE*/}
      <div className={styles.mobileSection}>
        <aside className={styles.sidebar}>
          <TitleBlurredText
            text={t('title')}
            startIndex={1}
            maxBlur={10}
            easing={'cubic'}
            className={styles.heroTitle}
            size={'small'}
            isHeading={false}
          />
          <p className={styles.grayText}>{t('intro')}</p>
          <p className={styles.grayText}>{t('publicationNote')}</p>
          <ol className={styles.grayText}>
            <li>{t('item1')}</li>
            <li>{t('item2')}</li>
            <li>{t('item3')}</li>
          </ol>
          <p className={styles.grayText}>{t('privacyNote')}</p>
        </aside>

        <form
          onSubmit={mobile.submit}
          noValidate
        >
          <Card
            theme={'gray'}
            className={styles.fields}
          >
            <InputField
              label={t('firstName')}
              placeholder={t('firstName')}
              error={mobile.fieldError('firstName')}
              {...mobile.register('firstName')}
            />
            <InputField
              label={t('lastName')}
              placeholder={t('lastName')}
              error={mobile.fieldError('lastName')}
              {...mobile.register('lastName')}
            />

            <InputField
              label={t('email')}
              type="email"
              placeholder="name@orgdomain.com"
              error={mobile.fieldError('email')}
              {...mobile.register('email')}
            />
            <InputField
              label={t('organization')}
              placeholder={t('organization')}
              error={mobile.fieldError('organization')}
              {...mobile.register('organization')}
            />

            <InputField
              label={t('orgRegNumber')}
              placeholder={t('orgRegNumber')}
              error={mobile.fieldError('organizationRegistrationNumber')}
              {...mobile.register('organizationRegistrationNumber')}
            />

            {/* Country select styled to match inputs */}
            <div className={styles.selectField}>
              <label className={styles.selectLabel}>{t('country')}</label>
              <div className={styles.selectWrap}>
                <select
                  className={styles.select}
                  aria-invalid={!!mobile.errors.country}
                  {...mobile.register('country')}
                  defaultValue=""
                >
                  <option
                    value=""
                    disabled
                  >
                    {t('selectCountry')}
                  </option>
                  {COUNTRIES.map((c) => (
                    <option
                      key={c}
                      value={c}
                    >
                      {t(`countries.${c}`)}
                    </option>
                  ))}
                </select>
                <span
                  className={styles.selectChevron}
                  aria-hidden
                >
                  ▾
                </span>
              </div>
              {mobile.fieldError('country') && <div className={styles.error}>{mobile.fieldError('country')}</div>}
            </div>

            <InputField
              label={t('companyPhone')}
              placeholder="+1-541-754-3010"
              error={mobile.fieldError('companyPhoneNumber')}
              {...mobile.register('companyPhoneNumber')}
            />
            <InputField
              label={t('mobilePhone')}
              placeholder="+1-541-754-3010"
              error={mobile.fieldError('mobilePhoneNumber')}
              {...mobile.register('mobilePhoneNumber')}
            />

            <TextAreaField
              label={t('message')}
              placeholder={t('messagePlaceholder')}
              error={mobile.fieldError('message')}
              className={styles.full}
              {...mobile.register('message')}
            />

            <InputField
              label={t('publicKey')}
              placeholder={t('publicKeyPlaceholder')}
              error={mobile.fieldError('publicKey')}
              className={styles.full}
              {...mobile.register('publicKey')}
            />
          </Card>

          {mobile.error && (
            <p
              role="alert"
              className={styles.formError}
            >
              {mobile.error}
            </p>
          )}
          {mobile.success && <p className={styles.formSuccess}>{mobile.success}</p>}

          <Button
            type="submit"
            className={styles.submit}
            disabled={mobile.busy}
            aria-busy={mobile.busy}
          >
            {mobile.busy ? t('submitting') : t('submit')}
          </Button>
        </form>
      </div>
    </section>
  );
}

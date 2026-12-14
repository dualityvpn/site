'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import Button from '@/ui/Button/Button';
import InputField from '@/ui/Input/InputField';
import { useSetPartnerDisplayName } from '@/lib/hooks/usePartner';
import { displayNameSchema, type DisplayNameValues } from '@/lib/types/partner';
import styles from './PartnerCabinet.module.scss';

type Props = {
  code: string;
  /** The name the follower's page shows now; null: it shows the code. */
  current: string | null;
};

/**
 * How the follower's page names the partner: "<name> recommends Duality VPN", as the page draws it, and the
 * field that sets the name. An empty name puts the code back.
 */
export default function DisplayNamePanel({ code, current }: Props) {
  const t = useTranslations('PartnerCabinet.name');
  const invite = useTranslations('Invite');
  const setName = useSetPartnerDisplayName();
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm<DisplayNameValues>({
    resolver: zodResolver(displayNameSchema),
    defaultValues: { display_name: current ?? '' },
  });
  const typed = watch('display_name').trim().replace(/\s+/g, ' ');

  const onSubmit = async (values: DisplayNameValues) => {
    setSaved(false);
    const result = await setName.mutateAsync(values);
    if (result.ok) return setSaved(true);
    setError('display_name', { type: result.status === 422 ? 'invalid' : 'failed' });
  };

  return (
    <div className={clsx(styles.panel, styles.namePanel)}>
      <div>
        <h2 className={styles.panelTitle}>{t('title')}</h2>
        <p
          className={styles.namePreview}
          aria-hidden
        >
          <span translate="no">{typed || code}</span> {invite('recommends')}
        </p>
      </div>
      <form
        className={styles.nameForm}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <InputField
          label={t('field')}
          placeholder={code}
          autoComplete="off"
          maxLength={32}
          error={errors.display_name ? (errors.display_name.type === 'failed' ? t('failed') : t('invalid')) : undefined}
          {...register('display_name', { onChange: () => setSaved(false) })}
        />
        <p className={styles.fieldHint}>{t('hint')}</p>
        <div className={styles.formActions}>
          <Button
            type="submit"
            theme="black"
            size="small"
            disabled={setName.isPending}
          >
            {setName.isPending ? t('saving') : t('save')}
          </Button>
          {saved && (
            <span
              className={styles.savedNote}
              role="status"
            >
              {t('saved')}
            </span>
          )}
        </div>
      </form>
    </div>
  );
}

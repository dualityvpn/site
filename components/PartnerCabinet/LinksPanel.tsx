'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import Button from '@/ui/Button/Button';
import InputField from '@/ui/Input/InputField';
import { useArchivePartnerLink, useCreatePartnerLink, usePartnerLinks } from '@/lib/hooks/usePartner';
import { linkNameSchema, type LinkNameValues, type PartnerLink } from '@/lib/types/partner';
import { CopyButton } from './CodeHero';
import LinksTable from './LinksTable';
import styles from './PartnerCabinet.module.scss';

/**
 * Tracked links: one link per placement (a video, a post), each with its visits, the code entries made through
 * its Telegram button and the paying customers among them. What no link can be credited with is shown on its
 * own line, and the note says which entries a link can and cannot see: payments are counted by code.
 */
export default function LinksPanel() {
  const t = useTranslations('PartnerCabinet.links');
  const links = usePartnerLinks();
  const result = links.data;

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}>{t('title')}</h2>
      <p className={styles.panelLead}>{t('lead')}</p>
      {result?.ok && (
        <CreateLinkForm
          full={result.data.links.length >= result.data.max_links}
          max={result.data.max_links}
        />
      )}
      {links.isPending && (
        <p
          className={styles.fieldHint}
          role="status"
        >
          {t('loading')}
        </p>
      )}
      {result && !result.ok && (
        <p
          className={styles.fieldHint}
          role="alert"
        >
          {t('error')}
        </p>
      )}
      {result?.ok &&
        (result.data.links.length === 0 ? (
          <p className={styles.linksEmpty}>{t('empty')}</p>
        ) : (
          <LinksTable
            links={result.data.links}
            unattributed={result.data.unattributed}
            actions={(link) => <LinkActions link={link} />}
          />
        ))}
      <p className={styles.fieldHint}>{t('note')}</p>
    </div>
  );
}

/** Copying a link, and removing it from the list. */
function LinkActions({ link }: { link: PartnerLink }) {
  const t = useTranslations('PartnerCabinet.links');
  const archive = useArchivePartnerLink();
  return (
    <>
      <CopyButton
        value={link.url}
        label={t('copy')}
        copied={t('copied')}
        className={styles.linkCopy}
      />
      <button
        type="button"
        className={styles.textButton}
        disabled={archive.isPending}
        onClick={() => {
          if (window.confirm(t('removeConfirm', { name: link.name }))) archive.mutate(link.slug);
        }}
      >
        {t('remove')}
      </button>
    </>
  );
}

/** Names a new placement and makes its link. */
function CreateLinkForm({ full, max }: { full: boolean; max: number }) {
  const t = useTranslations('PartnerCabinet.links');
  const create = useCreatePartnerLink();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<LinkNameValues>({ resolver: zodResolver(linkNameSchema), defaultValues: { name: '' } });

  const onSubmit = async (values: LinkNameValues) => {
    const answer = await create.mutateAsync(values);
    if (answer.ok) return reset();
    setError('name', { type: answer.status === 409 ? 'full' : answer.status === 422 ? 'invalid' : 'failed' });
  };

  const error = errors.name
    ? errors.name.type === 'full'
      ? t('full', { max })
      : errors.name.type === 'failed'
        ? t('failed')
        : t('invalid')
    : undefined;

  return (
    <form
      className={styles.linkForm}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <InputField
        label={t('field')}
        placeholder={t('placeholder')}
        autoComplete="off"
        maxLength={60}
        disabled={full}
        error={full ? t('full', { max }) : error}
        {...register('name')}
      />
      <Button
        type="submit"
        theme="black"
        size="small"
        className={styles.linkSubmit}
        disabled={full || create.isPending}
      >
        {create.isPending ? t('creating') : t('create')}
      </Button>
    </form>
  );
}

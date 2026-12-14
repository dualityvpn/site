'use client';

import { useFormatter, useTranslations } from 'next-intl';
import clsx from 'clsx';
import { usePartnerKeys } from '@/lib/hooks/usePartner';
import type { PartnerKey } from '@/lib/types/partner';
import { parseUtc } from '@/lib/utils/date';
import { CopyButton } from './CodeHero';
import styles from './PartnerCabinet.module.scss';

/** The keys, one per line, as the partner hands them out. */
const asText = (keys: PartnerKey[]): string => `${keys.map((k) => k.key).join('\n')}\n`;

/** Saves `text` as a file named `name`, from the browser. */
function download(text: string, name: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

/**
 * "Your keys": voucher keys an operator gave the partner to give away (user-api's docs/PARTNERS.md, "Keys from
 * the operator"), each with its plan and what became of it, a copy button for an unused one, and all unused
 * ones copied or saved at once. Nothing is shown to a partner who has no keys, or when they cannot be read.
 */
export default function KeysPanel() {
  const t = useTranslations('PartnerCabinet.keys');
  const format = useFormatter();
  const answer = usePartnerKeys().data;
  if (!answer?.ok || answer.data.keys.length === 0) return null;

  const keys = answer.data.keys;
  const unused = keys.filter((k) => k.status === 'active');
  const plan = (key: PartnerKey) =>
    key.access_level === null || key.period_months === null
      ? t('planUnknown')
      : t('plan', { level: t('level', { level: key.access_level }), months: key.period_months });
  const status = (key: PartnerKey) =>
    key.status === 'active'
      ? t('unused')
      : key.status === 'revoked'
        ? t('revoked')
        : t('redeemed', {
            date: key.redeemed_at ? format.dateTime(parseUtc(key.redeemed_at), { dateStyle: 'medium' }) : '',
          });

  return (
    <div className={clsx(styles.panel, styles.section)}>
      <h2 className={styles.panelTitle}>{t('title')}</h2>
      <p className={styles.panelLead}>{t('lead')}</p>
      <div className={styles.keysBar}>
        <p className={styles.keysSummary}>{t('summary', { unused: unused.length, total: keys.length })}</p>
        {unused.length > 0 && (
          <div className={styles.keysBulk}>
            <CopyButton
              value={asText(unused).trimEnd()}
              label={t('copyAll')}
              copied={t('copiedAll')}
              className={styles.linkCopy}
            />
            <button
              type="button"
              className={styles.textButton}
              onClick={() => download(asText(unused), t('fileName'))}
            >
              {t('download')}
            </button>
          </div>
        )}
      </div>
      <ul
        className={styles.keysList}
        aria-label={t('title')}
      >
        {keys.map((key) => (
          <li
            key={key.key}
            className={clsx(styles.keyRow, key.status !== 'active' && styles.keyUsed)}
            data-status={key.status}
          >
            <span
              className={styles.keyValue}
              translate="no"
            >
              {key.key}
            </span>
            <span className={styles.keyPlan}>{plan(key)}</span>
            <span className={styles.keyStatus}>{status(key)}</span>
            <span className={styles.keyAction}>
              {key.status === 'active' && (
                <CopyButton
                  value={key.key}
                  label={t('copy')}
                  copied={t('copied')}
                  className={styles.linkCopy}
                />
              )}
            </span>
          </li>
        ))}
      </ul>
      <p className={styles.fieldHint}>{t('note')}</p>
    </div>
  );
}

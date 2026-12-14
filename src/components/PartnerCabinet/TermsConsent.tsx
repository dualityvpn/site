'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import clsx from 'clsx';
import styles from './PartnerCabinet.module.scss';

/**
 * The required "I accept the Partner Terms v<version>" checkbox: the join step's and the banner's that asks a
 * partner from before the current version. The terms open in a new tab, so the cabinet keeps its state.
 */
export default function TermsConsent({
  version,
  termsHref,
  checked,
  onChange,
  onDark = false,
}: {
  version: string;
  termsHref: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  onDark?: boolean;
}) {
  const t = useTranslations('PartnerCabinet.termsConsent');
  return (
    <label className={clsx(styles.consent, onDark && styles.consentOnDark)}>
      <input
        type="checkbox"
        className={styles.consentBox}
        checked={checked}
        required
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>
        {t.rich('label', {
          version,
          terms: (chunks) => (
            <Link
              href={termsHref}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.inlineLink}
            >
              {chunks}
            </Link>
          ),
        })}
      </span>
    </label>
  );
}

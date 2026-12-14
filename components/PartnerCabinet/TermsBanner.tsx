'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import Button from '@/ui/Button/Button';
import { useAcceptPartnerTerms } from '@/lib/hooks/usePartner';
import TermsConsent from './TermsConsent';
import styles from './PartnerCabinet.module.scss';

/**
 * Asks a partner who has not accepted the current Partner Terms (he signed up before them, or before a new
 * version) to accept them. The overview is read again once he has, and the banner goes.
 */
export default function TermsBanner({ version, termsHref }: { version: string; termsHref: string }) {
  const t = useTranslations('PartnerCabinet.termsBanner');
  const [checked, setChecked] = useState(false);
  const accept = useAcceptPartnerTerms();
  const failed = accept.data !== undefined && !accept.data.ok;

  return (
    <div
      className={styles.termsBanner}
      role="region"
      aria-label={t('title', { version })}
    >
      <h2 className={styles.termsBannerTitle}>{t('title', { version })}</h2>
      <p className={styles.termsBannerText}>{t('text')}</p>
      <TermsConsent
        version={version}
        termsHref={termsHref}
        checked={checked}
        onChange={setChecked}
      />
      <Button
        theme="black"
        size="small"
        className={styles.termsBannerButton}
        disabled={!checked || accept.isPending}
        onClick={() => accept.mutate(version)}
      >
        {accept.isPending ? t('working') : t('button')}
      </Button>
      {failed && (
        <p
          className={styles.termsBannerError}
          role="alert"
        >
          {t('error')}
        </p>
      )}
    </div>
  );
}

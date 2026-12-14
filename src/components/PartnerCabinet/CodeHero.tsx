'use client';

import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import { usePricing } from '@/components/PricingProvider/PricingProvider';
import { copyText } from '@/lib/utils/clipboard';
import styles from './PartnerCabinet.module.scss';

type Props = {
  code: string;
  /** The site's /r/<CODE> page: the code, the bonus and the install buttons. */
  shareLink: string;
};

/** How long a copy button says "Copied". */
const COPIED_MS = 2000;

type CopyButtonProps = { value: string; label: string; copied: string; className?: string };

/** A button that copies `value` and says so for a moment (the code, the link, a tracked link, a kit text). */
export function CopyButton({ value, label, copied: copiedLabel, className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      className={clsx(styles.copyButton, className)}
      onClick={async () => setCopied(await copyText(value))}
    >
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}

/** The partner's code and share link, with copy and share buttons: what the partner came for. */
export default function CodeHero({ code, shareLink }: Props) {
  const t = useTranslations('PartnerCabinet.code');
  const offer = usePricing().partnerFollowerOffer;
  const [canShare, setCanShare] = useState(false);
  // navigator.share is there on phones and some desktops; the button is shown only where it is.
  useEffect(() => setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function'), []);

  const pitch =
    offer?.kind === 'premiumTrial'
      ? t('pitchWithTrial', { code, days: offer.days })
      : offer?.kind === 'traffic'
        ? t('pitchWithBonus', { code, gb: offer.gb })
        : t('pitch', { code });
  const telegramShare = `https://t.me/share/url?${new URLSearchParams({ url: shareLink, text: pitch })}`;
  const linkText = shareLink.replace(/^https?:\/\//, '');

  return (
    <div className={styles.hero}>
      <div className={styles.heroCode}>
        <p className={styles.heroLabel}>{t('label')}</p>
        <p
          className={styles.code}
          translate="no"
        >
          {code}
        </p>
        <CopyButton
          value={code}
          label={t('copyCode')}
          copied={t('copied')}
        />
      </div>

      <div className={styles.heroShare}>
        <p className={styles.heroLabel}>{t('linkLabel')}</p>
        <p
          className={styles.link}
          translate="no"
        >
          {linkText}
        </p>
        <div className={styles.shareActions}>
          <CopyButton
            value={shareLink}
            label={t('copyLink')}
            copied={t('copied')}
          />
          {canShare && (
            <button
              type="button"
              className={styles.shareButton}
              onClick={() => navigator.share({ url: shareLink, text: pitch }).catch(() => undefined)}
            >
              {t('share')}
            </button>
          )}
          <a
            className={styles.shareButton}
            href={telegramShare}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('telegram')}
          </a>
          <a
            className={styles.shareButton}
            href={shareLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('preview')}
          </a>
        </div>
        <p className={styles.heroHint}>{t('hint')}</p>
      </div>
    </div>
  );
}

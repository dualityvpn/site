'use client';

import { useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import { usePartnerLinks } from '@/lib/hooks/usePartner';
import { fillKitText } from '@/lib/partners/kit-text';
import type { PartnerKit } from '@/lib/partners/kit';
import { CopyButton } from './CodeHero';
import styles from './PartnerCabinet.module.scss';

type Props = {
  kit: PartnerKit;
  code: string;
  /** The code's page, /r/<CODE>: the link the texts carry unless a tracked link is chosen. */
  shareLink: string;
};

/**
 * The creative kit: the rules that matter for a post, the texts with the partner's code and link filled in
 * (each with a copy button), and the site's pictures to download. The link in the texts is the code's page,
 * or one of the partner's tracked links, so a script for a video can carry that video's link.
 */
export default function KitPanel({ kit, code, shareLink }: Props) {
  const t = useTranslations('PartnerCabinet.kit');
  const links = usePartnerLinks().data;
  const tracked = links?.ok ? links.data.links : [];
  const [chosen, setChosen] = useState(shareLink);
  const link = tracked.some((l) => l.url === chosen) ? chosen : shareLink;
  const pickerId = useId();

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}>{kit.heading}</h2>
      <p className={styles.panelLead}>{kit.intro}</p>

      <ul className={styles.kitRules}>
        {kit.rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>

      {tracked.length > 0 && (
        <div className={styles.kitPicker}>
          <label htmlFor={pickerId}>{t('linkPicker')}</label>
          <select
            id={pickerId}
            value={link}
            onChange={(event) => setChosen(event.target.value)}
          >
            <option value={shareLink}>{t('mainLink')}</option>
            {tracked.map((l) => (
              <option
                key={l.slug}
                value={l.url}
              >
                {l.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className={styles.kitTexts}>
        {kit.texts.map((entry) => {
          const filled = fillKitText(entry.text, code, link);
          return (
            <article
              key={entry.id}
              className={styles.kitText}
              data-kit={entry.id}
            >
              <div className={styles.kitTextHead}>
                <h3 className={styles.kitTextTitle}>{entry.title}</h3>
                <CopyButton
                  value={filled}
                  label={t('copy')}
                  copied={t('copied')}
                  className={styles.linkCopy}
                />
              </div>
              <p className={styles.kitTextBody}>{filled}</p>
            </article>
          );
        })}
      </div>

      {kit.banners.items.length > 0 && (
        <>
          <h3 className={styles.kitSubheading}>{kit.banners.heading}</h3>
          <p className={styles.fieldHint}>{kit.banners.note}</p>
          <ul className={styles.kitPictures}>
            {kit.banners.items.map((picture) => (
              <li key={picture.file}>
                <a
                  href={picture.file}
                  download
                  className={styles.kitPicture}
                >
                  <img
                    src={picture.file}
                    alt=""
                    loading="lazy"
                  />
                  <span className={styles.kitPictureTitle}>{picture.title}</span>
                  <span className={styles.kitPictureMeta}>{t('download', { size: picture.size })}</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

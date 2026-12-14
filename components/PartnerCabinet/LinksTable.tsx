'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import type { PartnerLink, PartnerLinks } from '@/lib/types/partner';
import styles from './PartnerCabinet.module.scss';

type Props = {
  links: PartnerLink[];
  unattributed: PartnerLinks['unattributed'];
  /** What can be done with a link (copy, remove); none in the preview of /partners. */
  actions?: (link: PartnerLink) => ReactNode;
};

/**
 * The tracked links and their counts, with the code's entries and customers no link is credited with on a
 * line of their own: the cabinet's table, and the preview of it on /partners.
 */
export default function LinksTable({ links, unattributed, actions }: Props) {
  const t = useTranslations('PartnerCabinet.links');
  return (
    <table className={styles.linksTable}>
      <thead>
        <tr>
          <th scope="col">{t('name')}</th>
          <th scope="col">{t('clicks')}</th>
          <th scope="col">{t('entries')}</th>
          <th scope="col">{t('paying')}</th>
          {actions && (
            <th scope="col">
              <span className={styles.visuallyHidden}>{t('actions')}</span>
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {links.map((link) => (
          <tr key={link.slug}>
            <th scope="row">
              <span className={styles.linkName}>{link.name}</span>
              <span
                className={styles.linkAddress}
                translate="no"
              >
                {link.url.replace(/^https?:\/\//, '')}
              </span>
            </th>
            <td data-label={t('clicks')}>{link.clicks}</td>
            <td data-label={t('entries')}>{link.entries}</td>
            <td data-label={t('paying')}>{link.paying_accounts}</td>
            {actions && <td className={styles.linkActions}>{actions(link)}</td>}
          </tr>
        ))}
        <tr className={styles.linksOther}>
          <th scope="row">{t('other')}</th>
          <td data-label={t('clicks')}>{t('notCounted')}</td>
          <td data-label={t('entries')}>{unattributed.entries}</td>
          <td data-label={t('paying')}>{unattributed.paying_accounts}</td>
          {actions && <td />}
        </tr>
      </tbody>
    </table>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import styles from './WhatIsMyIp.module.scss';

type Settings = { timeZone: string | null; utcOffset: string; languages: string[] };

/** "UTC+05:30": the browser's offset from UTC now (getTimezoneOffset counts the other way). */
function utcOffset(date: Date): string {
  const minutes = -date.getTimezoneOffset();
  const sign = minutes < 0 ? '-' : '+';
  const abs = Math.abs(minutes);
  return `UTC${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
}

/**
 * The rows of the browser's own settings that websites read with JavaScript: its time zone and
 * its languages. Only the browser knows them, so they are filled in once the page has loaded.
 */
export default function BrowserSettings() {
  const t = useTranslations('WhatIsMyIp');
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    setSettings({
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
      utcOffset: utcOffset(new Date()),
      languages: Array.from(navigator.languages ?? [navigator.language]),
    });
  }, []);

  const pending = <span className={styles.pending}>{t('checking')}</span>;

  return (
    <>
      <div className={styles.row}>
        <dt>{t('timeZone')}</dt>
        <dd dir="ltr">{settings ? `${settings.timeZone ?? t('notReported')} (${settings.utcOffset})` : pending}</dd>
      </div>
      <div className={styles.row}>
        <dt>{t('browserLanguages')}</dt>
        <dd dir="ltr">
          {settings ? (settings.languages.length > 0 ? settings.languages.join(', ') : t('notReported')) : pending}
        </dd>
      </div>
    </>
  );
}

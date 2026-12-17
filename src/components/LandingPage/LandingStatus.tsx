import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import clsx from 'clsx';
import type { LandingLocale } from '@/data/landing-pages';
import type { LandingStatus as LandingStatusData, StatusReport } from '@/lib/landing/status';
import styles from './LandingPage.module.scss';

type Props = { status: LandingStatusData; locale: LandingLocale };

/**
 * 2026-11-16, 2022-09 or 2009 as a date of that precision in `locale`, in the Gregorian calendar: a
 * year or a month alone does not convert to another calendar.
 */
function formatPartialDate(value: string, locale: LandingLocale): string {
  const [year, month = 1, day = 1] = value.split('-').map(Number);
  const precision: Intl.DateTimeFormatOptions =
    value.length === 4
      ? { year: 'numeric' }
      : value.length === 7
        ? { year: 'numeric', month: 'long' }
        : { year: 'numeric', month: 'long', day: 'numeric' };
  return new Intl.DateTimeFormat(locale, { ...precision, calendar: 'gregory', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month - 1, day)),
  );
}

/**
 * The dated reports of a landing page (lib/landing/status.ts): one row per country and event, its
 * state, and links to the sources, with the day they were last checked.
 */
export default async function LandingStatus({ status, locale }: Props) {
  const t = await getTranslations({ locale, namespace: 'LandingStatus' });
  const regions = new Intl.DisplayNames([locale], { type: 'region' });
  const time = (value: string) =>
    function TimeTag(chunks: ReactNode) {
      return <time dateTime={value}>{chunks}</time>;
    };
  const formatted = (value: string) => formatPartialDate(value, locale);
  const period = ({ since, until }: StatusReport) =>
    until
      ? t.rich('period', { from: formatted(since), to: formatted(until), start: time(since), end: time(until) })
      : t.rich('since', { date: formatted(since), time: time(since) });

  return (
    <section
      className={styles.status}
      aria-labelledby="landing-status"
    >
      <h2 id="landing-status">{t('heading')}</h2>
      <p className={styles.checked}>
        {t('note')} {t.rich('lastChecked', { date: formatted(status.lastChecked), time: time(status.lastChecked) })}
      </p>
      <ul className={styles.reports}>
        {status.reports.map((report) => (
          <li key={`${report.country ?? ''}-${report.what}-${report.since}`}>
            <div className={styles.reportHead}>
              <strong>{report.country ? regions.of(report.country) : t('worldwide')}</strong>
              <span className={clsx(styles.chip, styles[report.status])}>{t(`state.${report.status}`)}</span>
            </div>
            <p>
              {t(`kind.${report.what}`)} · {period(report)}
            </p>
            <p className={styles.sources}>
              {t('sources')}{' '}
              {report.sources.map((source, i) => (
                <span key={source.url}>
                  {i > 0 && ', '}
                  <a
                    href={source.url}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {source.publisher}
                  </a>{' '}
                  (<time dateTime={source.date}>{formatted(source.date)}</time>)
                </span>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

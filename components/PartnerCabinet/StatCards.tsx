'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { parseUtc } from '@/lib/utils/date';
import type { PartnerOverview } from '@/lib/types/partner';
import { money, usd } from './money';
import styles from './PartnerCabinet.module.scss';

/** The campaign at a glance: customers, earned, the balance that can be paid out, and when money comes next. */
export default function StatCards({ overview }: { overview: PartnerOverview }) {
  const t = useTranslations('PartnerCabinet.stats');
  const format = useFormatter();
  // Short: the date is a stat card's value.
  const formatDate = (value: string) => format.dateTime(parseUtc(value), { dateStyle: 'medium' });
  const { stats } = overview;
  const open = overview.payouts.find((payout) => payout.status === 'requested');

  // The next money: an open request's due day, else the day the oldest pending share becomes payable.
  const next = open
    ? { value: formatDate(open.due_by), note: t('nextRequested', { amount: money(open.amount_usd) }) }
    : overview.next_payable_at
      ? { value: formatDate(overview.next_payable_at), note: t('nextPayable', { amount: money(overview.pending_usd) }) }
      : { value: t('none'), note: t('nextNone') };

  const cards = [
    {
      label: t('customers'),
      value: String(stats.paying_accounts),
      note: t('entered', { count: stats.accounts_entered }),
    },
    {
      label: t('earned'),
      value: money(stats.share_usd),
      note: usd(overview.pending_usd) > 0 ? t('pending', { amount: money(overview.pending_usd) }) : t('noPending'),
    },
    {
      label: t('balance'),
      value: money(overview.available_usd),
      note:
        usd(overview.paid_usd) > 0
          ? t('paid', { amount: money(overview.paid_usd) })
          : t('minimum', {
              amount: money(overview.minimum_payout_usd),
            }),
    },
    { label: t('next'), value: next.value, note: next.note },
  ];

  return (
    <dl className={styles.stats}>
      {cards.map((card) => (
        <div
          key={card.label}
          className={styles.stat}
        >
          <dt className={styles.statLabel}>{card.label}</dt>
          <dd className={styles.statValue}>{card.value}</dd>
          <dd className={styles.statNote}>{card.note}</dd>
        </div>
      ))}
    </dl>
  );
}

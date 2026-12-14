'use client';

import clsx from 'clsx';
import { useFormatter, useTranslations } from 'next-intl';
import { parseUtc } from '@/lib/utils/date';
import type { PartnerOverview } from '@/lib/types/partner';
import { money, usd } from './money';
import styles from './PartnerCabinet.module.scss';

/** The latest payments of the partner's customers and the share of each; an empty state before the first. */
export default function SalesList({ overview }: { overview: PartnerOverview }) {
  const t = useTranslations('PartnerCabinet.sales');
  const format = useFormatter();
  const sales = overview.recent_sales;

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}>{t('title')}</h2>
      {sales.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>{t('emptyTitle')}</p>
          <p className={styles.emptyText}>
            {overview.stats.accounts_entered > 0
              ? t('emptyEntered', { count: overview.stats.accounts_entered })
              : t('emptyText')}
          </p>
        </div>
      ) : (
        <ol className={styles.sales}>
          {sales.map((sale, index) => {
            const refund = sale.kind === 'refund';
            return (
              <li
                key={`${sale.occurred_at}-${index}`}
                className={styles.sale}
              >
                <div className={styles.saleMain}>
                  <span className={styles.saleWhat}>
                    {refund
                      ? t('refund')
                      : sale.payment_number
                        ? t('payment', { number: sale.payment_number })
                        : t('noRevenue')}
                  </span>
                  <span className={styles.saleWhen}>
                    {format.dateTime(parseUtc(sale.occurred_at), { dateStyle: 'medium' })}
                    {sale.payment_number ? ` ${t('share', { percent: sale.share_percent })}` : ''}
                  </span>
                </div>
                <span className={clsx(styles.saleAmount, refund && styles.negative)}>
                  {usd(sale.share_usd) > 0 ? `+${money(sale.share_usd)}` : money(sale.share_usd)}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

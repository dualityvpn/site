import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import bento from '@/styles/bento.module.scss';
import styles from '../page.module.scss';

/** The ways to pay, as pills scattered over the card; the text names them for everyone. */
const PAYMENT_PILLS = [
  { key: 'appStore', className: styles.payPill1 },
  { key: 'googlePlay', className: clsx(bento.chipDark, styles.payPill2) },
  { key: 'card', className: styles.payPill3 },
  { key: 'stars', className: styles.payPill4 },
] as const;

/** How a plan is paid for: in a store, by card on the site, or with Telegram Stars. */
const PayYourWaySection = () => {
  const t = useTranslations('Pricing.Pay');

  return (
    <Card
      theme="gray"
      className={clsx(bento.card, bento.span5, styles.pay)}
    >
      <h2 className={bento.cardTitle}>{t('title')}</h2>
      <p className={bento.cardText}>{t('text')}</p>
      <div
        className={styles.payPills}
        aria-hidden="true"
      >
        {PAYMENT_PILLS.map(({ key, className }) => (
          <span
            key={key}
            className={clsx(bento.chip, styles.payPill, className)}
          >
            {t(`methods.${key}`)}
          </span>
        ))}
      </div>
    </Card>
  );
};

export default PayYourWaySection;

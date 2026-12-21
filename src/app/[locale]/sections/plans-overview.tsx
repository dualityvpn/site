import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import { getPricingCatalog, type PlanId } from '@/lib/pricing/catalog';
import { formatLocalPrice } from '@/lib/utils/currency';
import bento from '@/styles/bento.module.scss';
import styles from './home.module.scss';

/** The three plans in short on the home page: monthly prices and limits from the catalogue. */
const PlansOverviewSection = () => {
  const t = useTranslations('Home.PlansOverview');
  const tPlans = useTranslations('Home.Plans');
  const locale = useLocale();
  const { subscriptions, planCopy } = getPricingCatalog();
  const yearlyFrom = Math.min(subscriptions.basic.year, subscriptions.premium.year);
  const plans: { id: PlanId; monthly: number }[] = [
    { id: 'free', monthly: 0 },
    { id: 'basic', monthly: subscriptions.basic.month },
    { id: 'premium', monthly: subscriptions.premium.month },
  ];

  return (
    <Card
      theme="gray"
      className={clsx(bento.card, bento.span8, styles.plans)}
    >
      <div className={styles.plansHeader}>
        <h2 className={bento.sectionTitle}>{t('title')}</h2>
        <span className={styles.plansNote}>{t('note', { price: formatLocalPrice(yearlyFrom, locale) })}</span>
      </div>
      <ul className={styles.planGrid}>
        {plans.map(({ id, monthly }) => (
          <li
            key={id}
            className={clsx(styles.plan, id === 'premium' && styles.planDark)}
          >
            {id === 'premium' && <span className={styles.planTag}>{t('routingTag')}</span>}
            <span className={styles.planName}>{tPlans(`${id}.title`)}</span>
            <span className={styles.planPrice}>{formatLocalPrice(monthly, locale)}</span>
            <span className={styles.planNote}>{t(`${id}Note`, planCopy[id])}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
};

export default PlansOverviewSection;

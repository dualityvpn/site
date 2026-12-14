'use client';

import ButtonLink from '@/ui/Button/ButtonLink';
import { useTranslations } from 'next-intl';
import { usePricing } from '@/components/PricingProvider/PricingProvider';
import styles from './partners-cta.module.scss';

/** "Start earning with us": the way from the home page to the partner program, with its terms. */
const PartnersCTASection = () => {
  const t = useTranslations('Home.Partners');
  const terms = usePricing().partnerTerms;
  if (!terms) return null;

  return (
    <section className={styles.section}>
      <div className={styles.text}>
        <h2 className={styles.title}>{t('title')}</h2>
        <p className={styles.subtitle}>
          {t('text', {
            full: terms.fullSharePercent,
            payments: terms.fullSharePayments,
            later: terms.laterSharePercent,
          })}
        </p>
      </div>
      <ButtonLink
        href="/partners"
        theme="white"
        className={styles.button}
      >
        {t('button')}
      </ButtonLink>
    </section>
  );
};

export default PartnersCTASection;

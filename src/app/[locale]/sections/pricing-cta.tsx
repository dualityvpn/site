'use client';

import ButtonLink from '@/ui/Button/ButtonLink';
import { useTranslations } from 'next-intl';
import styles from './pricing-cta.module.scss';

const PricingCTASection = () => {
  const t = useTranslations('Home.PricingCTA');

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{t('title')}</h2>
      <p className={styles.subtitle}>{t('subtitle')}</p>
      <ButtonLink
        href="/pricing"
        theme="black"
        className={styles.button}
      >
        {t('cta')}
      </ButtonLink>
    </section>
  );
};

export default PricingCTASection;

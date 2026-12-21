import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import { SITE_FACTS } from '@/lib/config/site-facts';
import { PLATFORM_LIST_PARAMS } from '@/lib/download/store-links';
import bento from '@/styles/bento.module.scss';
import styles from '../page.module.scss';

/** What every plan has, the free one too. */
const EveryPlanSection = () => {
  const t = useTranslations('Pricing.EveryPlan');
  const tFeatures = useTranslations('Home.Features');
  const tPackage = useTranslations('Pricing.Package');
  const points = [
    tFeatures('noLogs.title'),
    t('platforms', PLATFORM_LIST_PARAMS),
    tFeatures('servers.title', { count: SITE_FACTS.serverCountries }),
    t('oneAccount'),
    tPackage('dataProtection'),
    t('openSource'),
  ];

  return (
    <Card
      theme="white"
      className={clsx(bento.card, bento.outlined, bento.span7, styles.everyPlan)}
    >
      <h2 className={bento.cardTitle}>{t('title')}</h2>
      <ul className={clsx(bento.checklist, styles.everyPlanList)}>
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </Card>
  );
};

export default EveryPlanSection;

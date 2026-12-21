import Image from 'next/image';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import { SITE_FACTS } from '@/lib/config/site-facts';
import bento from '@/styles/bento.module.scss';
import styles from '../page.module.scss';

/** Beside the heading: the app on two phones, the free start and how many people use it. */
const DownloadAsideSection = () => {
  const tHero = useTranslations('Home.Hero');
  const tPlans = useTranslations('Home.Plans');

  return (
    <Card
      theme="gray"
      className={clsx(bento.card, bento.span5, styles.aside)}
    >
      <Image
        src="/assets/images/sections/download-our-app-now/phones.png"
        alt=""
        width={429}
        height={703}
        priority
        fetchPriority="high"
        sizes="290px"
        className={styles.asidePhones}
      />
      <span className={clsx(bento.chip, styles.asideChip)}>{tPlans('free.cta')}</span>
      <p className={clsx(bento.statCard, bento.statCardDark, styles.asideStat)}>
        <span className={bento.statValue}>{tHero('users', { users: SITE_FACTS.users })}</span>
        <span className={bento.statLabel}>{tHero('usersLabel')}</span>
      </p>
    </Card>
  );
};

export default DownloadAsideSection;

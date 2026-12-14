'use client';

import SectionWithHeader from '@/ui/SectionWithHeader/SectionWithHeader';
import Card from '@/ui/Card/Card';
import Image from 'next/image';
import GreyCardText from '@/components/GreyCardText/GreyCardText';
import ButtonLink from '@/ui/Button/ButtonLink';
import { useTranslations } from 'next-intl';

import styles from './features.module.scss';

const FeaturesSection = () => {
  const tHide = useTranslations('Home.HideLocation');
  const tRouting = useTranslations('Home.Routing');
  const t = useTranslations('Home.Features');

  return (
    <SectionWithHeader header={t('title')}>
      <div className={styles.grid}>
        {/* Hide Your Location Card */}
        <Card theme="black" className={styles.hideCard}>
          <h3 className={styles.cardTitle}>{tHide('title')}</h3>
          <p className={styles.cardText}>{tHide('body')}</p>
          <div className={styles.imageWrapper}>
            <Image
              src="/assets/images/sections/hide/map.png"
              alt={tHide('mapAlt')}
              fill
              className={styles.mapImage}
            />
          </div>
        </Card>

        {/* Routing Card */}
        <Card theme="white" className={styles.routingCard}>
          <h3 className={styles.cardTitle}>{tRouting('heading')}</h3>
          <GreyCardText>{tRouting('body')}</GreyCardText>
          <ButtonLink
            href="/routing"
            theme="black"
            className={styles.button}
          >
            {tRouting('cta')}
          </ButtonLink>
        </Card>
      </div>
    </SectionWithHeader>
  );
};

export default FeaturesSection;

'use client';

import SectionWithHeader from '@/ui/SectionWithHeader/SectionWithHeader';
import Card from '@/ui/Card/Card';
import Image from 'next/image';
import styles from './three-simple-steps-to-using-duality.module.scss';
import clsx from 'clsx';
import useIsMobile from '@/lib/hooks/useIsMobile';
import { useTranslations } from 'next-intl';

const cardImages = [
  {
    id: 'card-1',
    imgSrcDesktop: '/assets/images/sections/usage/card-1.jpg',
    imgSrcMobile: '/assets/images/sections/usage/card-1-mobile.jpg',
  },
  {
    id: 'card-2',
    imgSrcDesktop: '/assets/images/sections/usage/card-2.jpg',
    imgSrcMobile: '/assets/images/sections/usage/card-2-mobile.jpg',
  },
  {
    id: 'card-3',
    imgSrcDesktop: '/assets/images/sections/usage/card-3.jpg',
    imgSrcMobile: '/assets/images/sections/usage/card-3-mobile.jpg',
  },
];

const UsageSection = () => {
  const t = useTranslations('Home.Steps');
  const cards = t.raw('cards') as { title: string; text: string }[];
  const isMobile = useIsMobile();

  return (
    <SectionWithHeader
      header={t('title')}
      className={styles.section}
    >
      <div className={styles.container}>
        {cards.map((card, idx) => {
          const { imgSrcDesktop, imgSrcMobile, id } = cardImages[idx];
          return (
            <Card
              key={id}
              theme={'white'}
              className={styles.usageCard}
            >
              <h3>{card.title}</h3>
              <p className={styles.text}>{card.text}</p>
              <div className={clsx(styles.imageWrapper, styles[id])}>
                <Image
                  src={isMobile ? imgSrcMobile : imgSrcDesktop}
                  alt={''}
                  fill
                  style={{ objectFit: 'contain', objectPosition: 'bottom center' }}
                />
              </div>
            </Card>
          );
        })}
      </div>
    </SectionWithHeader>
  );
};

export default UsageSection;

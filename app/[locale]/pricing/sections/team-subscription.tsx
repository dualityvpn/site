'use client';

import SectionWithHeader from '@/ui/SectionWithHeader/SectionWithHeader';
import Image from 'next/image';
import ImageCard from '@/components/ImageCard/ImageCard';
import Card from '@/ui/Card/Card';
import Button from '@/ui/Button/Button';
import ButtonLink from '@/ui/Button/ButtonLink';

import styles from './team-subscription.module.scss';
import { useTranslations } from 'next-intl';

const TeamSubscriptionSection = () => {
  const t = useTranslations('Pricing.Team');

  return (
    <SectionWithHeader header={t('title')}>
      <div className={styles.grid}>
        {/* Left: visual */}
        <ImageCard
          className={styles.mediaCard}
          imgSrc="/assets/images/sections/pricing/team-subscriptions/phones.png"
        />

        {/* Right: copy card */}
        <Card
          theme="white"
          className={styles.copyCard}
        >
          <h3 className={styles.header}>{t('heading')}</h3>
          <p className={styles.grayText}>{t('text')}</p>
        </Card>

        {/* Bottom: full-width contact card */}
        <Card
          theme="white"
          className={styles.contactCard}
        >
          <div className={styles.contactInner}>
            <div className={styles.contactCopy}>
              <h3>{t('setupHeading')}</h3>
              <p className={styles.teamText}>{t('setupText')}</p>
              <Button
                theme="black"
                className={styles.cta}
              >
                {t('cta')}
              </Button>
            </div>

            <div
              className={styles.globeWrap}
              aria-hidden="true"
            >
              <Image
                src="/assets/images/sections/pricing/team-subscriptions/globe-dots.png"
                alt=""
                fill
                sizes="(max-width: 768px) 40vw, 26vw"
                priority
                fetchPriority="high"
                style={{ objectFit: 'contain', objectPosition: 'right bottom' }}
              />
            </div>
          </div>
        </Card>
      </div>
      <ButtonLink
        href="/contact-us"
        theme="black"
        className={styles.mobileCta}
      >
        {t('cta')}
      </ButtonLink>
    </SectionWithHeader>
  );
};

export default TeamSubscriptionSection;

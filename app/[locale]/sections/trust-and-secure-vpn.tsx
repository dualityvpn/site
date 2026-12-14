'use client';

import SectionWithHeader from '@/ui/SectionWithHeader/SectionWithHeader';
import Card from '@/ui/Card/Card';
import ButtonLink from '@/ui/Button/ButtonLink';
import Image from 'next/image';
import ImageCard from '@/components/ImageCard/ImageCard';

import styles from './trust-and-secure-vpn.module.scss';
import GreyCardText from '@/components/GreyCardText/GreyCardText';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';

export default function TrustAndSecureVpnSection() {
  const t = useTranslations('Home.Trust');
  const features = t.raw('features') as { title: string; text: string }[];

  return (
    <SectionWithHeader
      header={t('title')}
      className={styles.section}
    >
      <div className={styles.grid}>
        {/* Left hero image */}
        <ImageCard
          className={styles.hero}
          imgSrc={'/assets/images/sections/trust-and-secure-vpn/card-image.jpg'}
        />

        {/* Right feature cards */}
        {features.map((f, i) => (
          <Card
            key={f.title}
            theme="white"
            className={clsx(styles.featCard, styles[`feat${i + 1}`])}
          >
            <h3 className={styles.cardTitle}>{f.title}</h3>
            <GreyCardText>{f.text}</GreyCardText>
          </Card>
        ))}

        {/* Bottom locations card with 50/50 content + image */}
        <Card
          theme="white"
          className={clsx(styles.featCard, styles.locations)}
        >
          <div className={styles.locationsInner}>
            <div className={styles.locationsCopy}>
              <h3 className={styles.cardTitle}>{t('locationsTitle')}</h3>
              <GreyCardText>{t('locationsText')}</GreyCardText>
              <ButtonLink
                href="/download"
                className={styles.btn}
                theme="black"
              >
                {t('cta')}
              </ButtonLink>
            </div>

            <div className={styles.locationsImage}>
              <Image
                src={'/assets/images/sections/trust-and-secure-vpn/countries.jpg'}
                alt={t('mapAlt')}
                fill
                sizes="50vw"
                style={{ objectFit: 'contain', objectPosition: 'center' }}
              />
            </div>
          </div>
        </Card>
      </div>

      <ButtonLink
        href="/download"
        className={styles.mobileBtn}
        theme="black"
      >
        {t('cta')}
      </ButtonLink>
    </SectionWithHeader>
  );
}

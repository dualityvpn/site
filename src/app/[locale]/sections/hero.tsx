'use client';

import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';

import styles from './hero.module.scss';
import SmartDownloadButton from '@/components/SmartDownloadButton/SmartDownloadButton';

import Image from 'next/image';
import useIsMobile from '@/lib/hooks/useIsMobile';
import { useTranslations } from 'next-intl';
import { DEVICES, type Device } from '@/lib/utils/devices';

const getImgSrc = (device: Device) => `/icons/${device}-small.svg`;

type HeroSectionProps = {
  withRouterGuide: boolean;
};

const HeroSection = ({ withRouterGuide }: HeroSectionProps) => {
  const t = useTranslations('Home.Hero');
  const isMobile = useIsMobile();

  return (
    <section>
      <TitleBlurredText
        text={'duality.vpn'}
        startIndex={1}
        maxBlur={10}
        easing={'cubic'}
        className={styles.heroTitle}
        isHeading={false}
      />
      {isMobile ? (
        <div className={styles.grid}>
          <div className={styles.imgWrap}>
            <Image
              src="/assets/images/sections/hero/main.png"
              alt={t('imageAlt')}
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 768px) 100vw, 50vw"
              style={{ objectFit: 'contain', objectPosition: 'center' }}
              className={styles.image}
            />
          </div>

          <h1 className={styles.heading}>{t('heading')}</h1>
          <p>
            {t('taglineLine1')}
            <br />
            {t('taglineLine2')}
          </p>
          <div className={styles.downloadButton}>
            <SmartDownloadButton
              placement="home"
              withRouterGuide={withRouterGuide}
            />
          </div>
          <div className={styles.devices}>
            <p className={styles.text}>{t('availableLabel')}</p>
            <div className={styles.deviceGrid}>
              {DEVICES.map((device) => (
                <img
                  src={getImgSrc(device)}
                  alt={device}
                  key={device}
                  width={32}
                  height={32}
                  loading="lazy"
                  decoding="async"
                />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.grid}>
          <div>
            <h1 className={styles.heading}>{t('heading')}</h1>
            <p>
              {t('taglineLine1')}
              <br />
              {t('taglineLine2')}
            </p>
            <div className={styles.downloadButton}>
              <SmartDownloadButton
                placement="home"
                withRouterGuide={withRouterGuide}
              />
            </div>
            <div className={styles.devices}>
              <p className={styles.text}>{t('availableLabel')}</p>
              <div className={styles.deviceGrid}>
                {DEVICES.map((device) => (
                  <img
                    src={getImgSrc(device)}
                    alt={device}
                    key={device}
                    width={32}
                    height={32}
                    loading="lazy"
                    decoding="async"
                  />
                ))}
              </div>
            </div>
          </div>
          <div className={styles.imgWrap}>
            <Image
              src="/assets/images/sections/hero/main.png"
              alt={t('imageAlt')}
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 1024px) 50vw, 600px"
              style={{ objectFit: 'contain', objectPosition: 'right' }}
              className={styles.image}
            />
          </div>
        </div>
      )}
    </section>
  );
};

export default HeroSection;

'use client';
import Card from '@/ui/Card/Card';
import ButtonLink from '@/ui/Button/ButtonLink';
import Image from 'next/image';
import styles from './download-our-app-now.module.scss';
import useIsMobile from '@/lib/hooks/useIsMobile';
import { useTranslations } from 'next-intl';
import { SITE_FACTS } from '@/lib/config/site-facts';

export default function DownloadOurAppNowSection() {
  const t = useTranslations('Home.DownloadApp');
  const isMobile = useIsMobile();
  const imgSrc = isMobile
    ? '/assets/images/sections/download-our-app-now/phones-small.png'
    : '/assets/images/sections/download-our-app-now/phones.png';
  return (
    <section className={styles.section}>
      <Card
        theme={isMobile ? 'gray' : 'black'}
        className={styles.panel}
      >
        <div className={styles.grid}>
          <div className={styles.wrapper}>
            <div className={styles.imageContainer}>
              <Image
                src={imgSrc}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                style={{ objectFit: 'contain' }}
              />
            </div>
          </div>

          <div className={styles.textContainer}>
            <h2 className={styles.title}>{t('title')}</h2>
            <p className={styles.text}>{t('text', { users: SITE_FACTS.users })}</p>

            {!isMobile && (
              <ButtonLink
                href="/download"
                theme="black"
                className={styles.cta}
              >
                {t('cta')}
              </ButtonLink>
            )}
          </div>
        </div>
      </Card>
      {isMobile && (
        <ButtonLink
          href="/download"
          theme="black"
          className={styles.mobileCta}
        >
          {t('cta')}
        </ButtonLink>
      )}
    </section>
  );
}

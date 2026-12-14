'use client';

import SectionWithHeader from '@/ui/SectionWithHeader/SectionWithHeader';
import Card from '@/ui/Card/Card';
import ButtonLink from '@/ui/Button/ButtonLink';
import styles from './our-transparency.module.scss';
import { useTranslations } from 'next-intl';

export default function OurTransparency() {
  const t = useTranslations('Home.Transparency');
  const tCommon = useTranslations('Common');
  const doPoints = t.raw('doPoints') as string[];
  const dontPoints = t.raw('dontPoints') as string[];

  return (
    <SectionWithHeader header={t('title')}>
      {/*DESKTOP*/}
      <Card
        theme="gray"
        className={styles.outer}
      >
        <div className={styles.flex}>
          {/* Left inner white card */}
          <div className={styles.left}>
            <h3>{t('doTitle')}</h3>
            <ul className={styles.points}>
              {doPoints.map((p) => (
                <li
                  key={p}
                  className={styles.point}
                >
                  <span className={`${styles.icon} ${styles.ok}`}>✓</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            <ButtonLink
              href="/download"
              theme="black"
              className={styles.cta}
            >
              {tCommon('startForFree')}
            </ButtonLink>
          </div>

          {/* Right inner white card */}
          <Card
            theme="white"
            className={styles.inner}
          >
            <h3 className={styles.title}>{t('dontTitle')}</h3>
            <ul className={styles.points}>
              {dontPoints.map((p) => (
                <li
                  key={p}
                  className={styles.point}
                >
                  <span className={`${styles.icon} ${styles.no}`}>✕</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            <p className={styles.footnote}>{t('footnote')}</p>
          </Card>
        </div>
      </Card>

      {/*MOBILE*/}
      <Card
        theme="gray"
        className={styles.outerMobile}
      >
        <div className={styles.left}>
          <h3>{t('doTitle')}</h3>
          <ul className={styles.points}>
            {doPoints.map((p) => (
              <li
                key={p}
                className={styles.point}
              >
                <span className={`${styles.icon} ${styles.ok}`}>✓</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
      <Card
        theme="white"
        className={styles.innerMobile}
      >
        <h3 className={styles.title}>{t('dontTitle')}</h3>
        <ul className={styles.points}>
          {dontPoints.map((p) => (
            <li
              key={p}
              className={styles.point}
            >
              <span className={`${styles.icon} ${styles.no}`}>✕</span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
        <p className={styles.footnote}>{t('footnote')}</p>
      </Card>

      <ButtonLink
        href="/download"
        theme="black"
        className={styles.mobileCta}
      >
        {tCommon('startForFree')}
      </ButtonLink>
    </SectionWithHeader>
  );
}

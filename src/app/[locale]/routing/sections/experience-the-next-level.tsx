'use client';

import Card from '@/ui/Card/Card';
import Image from 'next/image';
import styles from './experience-the-next-level.module.scss';
import ButtonLink from '@/ui/Button/ButtonLink';
import FaqItem from '@/components/FaqItem/FaqItem';
import SectionWithHeader from '@/ui/SectionWithHeader/SectionWithHeader';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import DownloadOurAppNowSection from '../../sections/download-our-app-now';
import clsx from 'clsx';

type FeatureBlock = {
  id: string;
  title: string;
  body: string;
  bullets?: string[];
};

type FinalSection = {
  title: string;
  body: string[];
  cta: string;
};

type AnswerSection = {
  title: string;
  body: string[];
};

type FaqRow = { question: string; answer: string };

type MoreLink = { label: string; href: string };

type Screenshot = { src: string; width: number; height: number };

// App screenshots, at their pixel size (next/image reserves the space and serves a resized copy).
const imageMap: Record<string, Screenshot> = {
  hero: { src: '/assets/routing/Body.png', width: 415, height: 871 },
  advancedGeo: { src: '/assets/routing/Body-1.png', width: 419, height: 788 },
  countryRules: { src: '/assets/routing/country-rules.png', width: 294, height: 617 },
  excludeCountries: { src: '/assets/routing/exclude-countries.png', width: 508, height: 512 },
  trafficDirection: { src: '/assets/routing/Group-1171275253.png', width: 419, height: 788 },
  final: { src: '/assets/routing/final.png', width: 294, height: 617 },
};

const imageSetClassMap: Record<string, string | undefined> = {
  countryRules: styles.featureImageSetShort,
  excludeCountries: styles.featureImageSet40,
  trafficDirection: styles.featureImageSet40,
};

const imageClassMap: Record<string, string | undefined> = {
  countryRules: styles.featureImageTop,
  excludeCountries: styles.featureImageBottom,
  trafficDirection: styles.featureImageBottom,
};

const ExperienceTheNextLevelSection = () => {
  const t = useTranslations('RoutingPage');
  const featureBlocks = t.raw('featureBlocks') as FeatureBlock[];
  const answer = t.raw('answer') as AnswerSection;
  const finalSection = t.raw('final') as FinalSection;
  const faq = t.raw('faq.items') as FaqRow[];
  const moreLinks = t.raw('more.links') as MoreLink[];

  return (
    <section className={styles.page}>
      <Card
        theme="gray"
        className={styles.hero}
      >
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>{t('hero.heading')}</h1>
          <p className={styles.heroBody}>{t('hero.body')}</p>
          <ButtonLink
            href="/download"
            theme="black"
            className={styles.heroButton}
          >
            {t('hero.cta')}
          </ButtonLink>
        </div>
        <div className={styles.heroMedia}>
          <div className={styles.heroFrame}>
            <Image
              {...imageMap.hero}
              alt={t('hero.imageAlt')}
              sizes="352px"
              className={styles.heroImage}
            />
          </div>
        </div>
      </Card>

      <section className={styles.answer}>
        <h2>{answer.title}</h2>
        {answer.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>

      <div className={styles.featureStack}>
        {featureBlocks.map((feature, index) => (
          <article
            key={feature.id}
            className={clsx(styles.feature, index % 2 === 0 ? styles.featureLeft : styles.featureRight)}
          >
            <div
              className={styles.featureMedia}
              aria-hidden
            >
              {/* Illustrates the text beside it: decorative, hence no alt text. */}
              <div className={clsx(styles.featureImageSet, imageSetClassMap[feature.id])}>
                <Image
                  {...imageMap[feature.id]}
                  alt=""
                  sizes="252px"
                  className={clsx(styles.featureImage, imageClassMap[feature.id])}
                />
              </div>
            </div>
            <div className={styles.featureContent}>
              <h2>{feature.title}</h2>
              <p>{feature.body}</p>
              {feature.bullets && feature.bullets.length > 0 && (
                <ul className={styles.featureList}>
                  {feature.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        ))}
      </div>

      <Card
        theme="white"
        className={styles.finalSection}
      >
        <div
          className={styles.finalMedia}
          aria-hidden
        >
          <div className={styles.finalFrame}>
            <Image
              {...imageMap.final}
              alt=""
              sizes="420px"
              className={styles.finalImage}
            />
          </div>
        </div>
        <div className={styles.finalContent}>
          <h2>{finalSection.title}</h2>
          <div className={styles.finalBody}>
            {finalSection.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <ButtonLink
            href="/pricing"
            theme="black"
            className={styles.finalButton}
          >
            {finalSection.cta}
          </ButtonLink>
        </div>
      </Card>

      <SectionWithHeader header={t('faq.title')}>
        <div className={styles.faqList}>
          {faq.map((item, i) => (
            <FaqItem
              key={item.question}
              title={item.question}
              defaultOpen={i === 0}
            >
              <p className={styles.faqAnswer}>{item.answer}</p>
            </FaqItem>
          ))}
        </div>
      </SectionWithHeader>

      <section className={styles.more}>
        <h2>{t('more.title')}</h2>
        <ul className={styles.moreList}>
          {moreLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href}>{link.label}</Link>
            </li>
          ))}
        </ul>
      </section>

      <DownloadOurAppNowSection />
    </section>
  );
};

export default ExperienceTheNextLevelSection;

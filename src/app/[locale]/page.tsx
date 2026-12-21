import clsx from 'clsx';
import React from 'react';
import HeroSection from './sections/hero';
import FeaturesSection from './sections/features';
import PlansOverviewSection from './sections/plans-overview';
import OpenSourceSection from './sections/open-source';
import FaqCard from '@/components/FaqCard/FaqCard';
import { getPageMetadata } from '@/lib/metadata';
import { faqPageJsonLd, getFaqEntries } from '@/lib/seo/schema';
import { getLocale, getTranslations } from 'next-intl/server';
import bento from '@/styles/bento.module.scss';
import styles from './sections/home.module.scss';

export const generateMetadata = () => getPageMetadata('home');

export default async function Home() {
  const questions = await getFaqEntries(await getLocale(), 'Home.Questions');
  const t = await getTranslations('Home.FAQ');
  return (
    <div className={clsx(bento.bento, styles.page)}>
      <HeroSection />
      <FeaturesSection />
      <PlansOverviewSection />
      <OpenSourceSection />
      {/* The questions of the FAQPage data below: structured data describes what the page shows. */}
      <FaqCard
        items={questions}
        title={t('title')}
        hideTitle
        className={bento.span12}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd(questions)) }}
      />
    </div>
  );
}

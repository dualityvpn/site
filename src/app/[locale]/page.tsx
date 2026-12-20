import React from 'react';
import HeroSection from './sections/hero';
import FeaturesSection from './sections/features';
import PlansOverviewSection from './sections/plans-overview';
import OpenSourceSection from './sections/open-source';
import QuestionsSection from './sections/questions';
import { getPageMetadata } from '@/lib/metadata';
import { faqPageJsonLd, getFaqEntries } from '@/lib/seo/schema';
import { getLocale } from 'next-intl/server';
import styles from './sections/home.module.scss';

export const generateMetadata = () => getPageMetadata('home');

export default async function Home() {
  const questions = await getFaqEntries(await getLocale(), 'Home.Questions');
  return (
    <div className={styles.bento}>
      <HeroSection />
      <FeaturesSection />
      <PlansOverviewSection />
      <OpenSourceSection />
      {/* The questions of the FAQPage data below: structured data describes what the page shows. */}
      <QuestionsSection items={questions} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd(questions)) }}
      />
    </div>
  );
}

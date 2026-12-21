import clsx from 'clsx';
import RoutingHeroSection from './sections/hero';
import AnswerSection from './sections/answer';
import StepsSection from './sections/steps';
import RulesSection from './sections/rules';
import PremiumSection from './sections/premium';
import MoreSection from './sections/more';
import FaqCard from '@/components/FaqCard/FaqCard';
import { getTranslations } from 'next-intl/server';
import { getPageMetadata } from '@/lib/metadata';
import { faqPageJsonLd, type FaqEntry } from '@/lib/seo/schema';
import bento from '@/styles/bento.module.scss';
import styles from './page.module.scss';

export const generateMetadata = () => getPageMetadata('routing');

export default async function Routing() {
  const t = await getTranslations('RoutingPage.faq');
  const questions = t.raw('items') as FaqEntry[];
  return (
    <div className={clsx(bento.bento, styles.page)}>
      <RoutingHeroSection />
      <AnswerSection />
      <StepsSection />
      <RulesSection />
      {/* The questions of the FAQPage data below: structured data describes what the page shows. */}
      <FaqCard
        items={questions}
        title={t('title')}
        singleColumn
        className={bento.span7}
      />
      <PremiumSection />
      <MoreSection />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd(questions)) }}
      />
    </div>
  );
}

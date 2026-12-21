import clsx from 'clsx';
import PlansSection from './sections/plans';
import EveryPlanSection from './sections/every-plan';
import PayYourWaySection from './sections/pay-your-way';
import TeamSubscriptionSection from './sections/team-subscription';
import CompareSection from './sections/compare';
import FaqCard from '@/components/FaqCard/FaqCard';
import { faqPageJsonLd, getFaqEntries, getPricingPageJsonLd } from '@/lib/seo/schema';
import { getLocale, getTranslations } from 'next-intl/server';
import { getPageMetadata } from '@/lib/metadata';
import shared from '@/styles/shared.module.scss';
import bento from '@/styles/bento.module.scss';
import styles from './page.module.scss';

export const generateMetadata = () => getPageMetadata('pricing');

export default async function Pricing() {
  const locale = await getLocale();
  const t = await getTranslations('Pricing');
  const tFaq = await getTranslations('Home.FAQ');
  // The questions the FAQ card shows and the FAQPage data describes.
  const questions = await getFaqEntries(locale, 'Home.FAQ');
  return (
    <div className={clsx(bento.bento, styles.page)}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getPricingPageJsonLd(locale)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd(questions)) }}
      />
      <h1 className={shared.visuallyHidden}>{t('heading')}</h1>
      <PlansSection />
      <EveryPlanSection />
      <PayYourWaySection />
      <TeamSubscriptionSection />
      <CompareSection />
      <FaqCard
        items={questions}
        title={tFaq('title')}
        className={bento.span12}
      />
    </div>
  );
}

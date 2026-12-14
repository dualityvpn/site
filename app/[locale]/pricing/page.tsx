import DownloadOurAppNowSection from '../sections/download-our-app-now';
import ChooseThePlan from '../sections/choose-the-plan';
import FrequentlyAskedQuestions from '../sections/frequently-asked-questions';
import TeamSubscriptionSection from './sections/team-subscription';
import { getPricingPageJsonLd, getFaqJsonLd } from '@/lib/seo/schema';
import { getLocale, getTranslations } from 'next-intl/server';
import { getPageMetadata } from '@/lib/metadata';
import shared from '@/styles/shared.module.scss';
import { Link } from '@/i18n/routing';
import styles from './page.module.scss';

export const generateMetadata = () => getPageMetadata('pricing');

export default async function Pricing() {
  const locale = await getLocale();
  const t = await getTranslations('Pricing');
  const pricingSchemaOrg = getPricingPageJsonLd(locale);
  const faqSchemaOrg = await getFaqJsonLd(locale);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingSchemaOrg) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchemaOrg) }}
      />
      <h1 className={shared.visuallyHidden}>{t('heading')}</h1>
      <ChooseThePlan />
      <p className={styles.compare}>
        <Link href="/blog/duality-vpn-price-cut-comparison">{t('compareLink')}</Link>
      </p>
      <TeamSubscriptionSection />
      <DownloadOurAppNowSection />
      <FrequentlyAskedQuestions />
    </>
  );
}

import React from 'react';
import HeroSection from './sections/hero';
import TrustAndSecureVpnSection from './sections/trust-and-secure-vpn';
import OurTransparency from './sections/our-transparency';
import FeaturesSection from './sections/features';
import PricingCTASection from './sections/pricing-cta';
import PartnersCTASection from './sections/partners-cta';
import DownloadOurAppNowSection from './sections/download-our-app-now';
import FrequentlyAskedQuestions from './sections/frequently-asked-questions';
import { getPageMetadata } from '@/lib/metadata';
import { getFaqJsonLd } from '@/lib/seo/schema';
import { isPartnersPublished } from '@/lib/partners/content';
import { isRouterGuidePublished } from '@/lib/router/content';
import { getLocale } from 'next-intl/server';

export const generateMetadata = () => getPageMetadata('home');

export default async function Home() {
  const faqSchema = await getFaqJsonLd(await getLocale());
  return (
    <>
      <HeroSection withRouterGuide={isRouterGuidePublished()} />
      <TrustAndSecureVpnSection />
      <OurTransparency />
      <FeaturesSection />
      <PricingCTASection />
      {/* Only once /partners is published: the band leads there. */}
      {isPartnersPublished() && <PartnersCTASection />}
      <DownloadOurAppNowSection />
      {/* The questions of the FAQPage data below (Home.FAQ): structured data describes what the page shows. */}
      <FrequentlyAskedQuestions />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}

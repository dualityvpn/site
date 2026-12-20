import { pageTextLocales } from '@/i18n/page-text-locales';
import React from 'react';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import Providers from '../providers';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import { featuredLanding, publishedLandingKinds } from '@/lib/landing/content';
import { isPartnersPublished } from '@/lib/partners/content';
import { isBusinessPublished } from '@/lib/business/content';
import BreadcrumbSchema from '@/components/BreadcrumbSchema/BreadcrumbSchema';
import shared from '@/styles/shared.module.scss';
import { headers } from 'next/headers';
import { Metadata } from 'next';
import { getAggregateOfferJsonLd, ORGANIZATION_COMPANY, ORGANIZATION_LOGO } from '@/lib/seo/schema';
import { canonicalUrl, getRequestPagePath, localizedUrl } from '@/lib/seo/urls';
import { defaultLocale } from '@/i18n/locales';
import { APP_STORE_ID, ORGANIZATION_SAME_AS, SITE_URL } from '@/lib/config/config';
import { getPricingCatalog } from '@/lib/pricing/catalog';
import { PricingProvider } from '@/components/PricingProvider/PricingProvider';

// Message namespaces that only server code reads (getTranslations: page metadata, the server
// location pages). They stay out of the catalogue sent to the browser; every other namespace
// has a client component that reads it. A namespace a client component starts to read must
// leave this list, or that component shows its message keys.
const SERVER_ONLY_NAMESPACES = new Set<string>(['Metadata', 'ServerPage', 'Breadcrumbs']);

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

// Generate metadata with hreflang alternates for SEO
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const pagePath = await getRequestPagePath(locale);

  // hreflang between the locales that have this page's text; x-default is the English version
  const languages: Record<string, string> = Object.fromEntries(
    pageTextLocales(pagePath).map((loc) => [loc, localizedUrl(loc, pagePath)]),
  );
  languages['x-default'] = localizedUrl(defaultLocale, pagePath);

  // A locale that shows the English text of this page names the English page as canonical
  const canonical = canonicalUrl(locale, pagePath);

  return {
    alternates: {
      canonical,
      languages,
    },
    // Safari's smart app banner: "Open / Get" for the App Store listing
    ...(APP_STORE_ID && { itunes: { appId: APP_STORE_ID } }),
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  // Validate locale
  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  // The messages client components read
  const messages = Object.fromEntries(
    Object.entries(await getMessages()).filter(([namespace]) => !SERVER_ONLY_NAMESPACES.has(namespace)),
  );

  // Get the pathname for breadcrumbs
  const headersList = await headers();
  const pathname = headersList.get('x-pathname') || '/';

  // Schema.org structured data
  const baseUrl = SITE_URL;
  const schemaOrg = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${baseUrl}/#organization`,
        name: 'Duality VPN',
        alternateName: 'duality.vpn',
        url: baseUrl,
        logo: ORGANIZATION_LOGO,
        sameAs: ORGANIZATION_SAME_AS,
        description:
          'Privacy-focused VPN service providing encrypted internet connections. Browsing history is not logged.',
        ...ORGANIZATION_COMPANY,
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: `${baseUrl}/`,
        name: 'Duality VPN',
        alternateName: 'Duality',
        publisher: {
          '@id': `${baseUrl}/#organization`,
        },
        inLanguage: locale,
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${baseUrl}/#vpnapp`,
        name: 'Duality VPN',
        applicationCategory: 'SecurityApplication',
        operatingSystem: ['macOS', 'iOS', 'Android'],
        offers: getAggregateOfferJsonLd(locale),
        featureList: [
          'No browsing-history logs',
          'Multiple server locations',
        ],
        screenshot: `${baseUrl}/assets/images/og/duality-home.png`,
      },
    ],
  };

  return (
    <>
      <NextIntlClientProvider
        locale={locale}
        messages={messages}
      >
        <Providers>
          <PricingProvider catalog={getPricingCatalog()}>
            <Header />
            <main>
              <div className={shared.container}>{children}</div>
            </main>
            <Footer
              landingHubs={publishedLandingKinds()}
              featuredLanding={featuredLanding(locale)}
              partners={isPartnersPublished()}
              business={isBusinessPublished()}
            />
          </PricingProvider>
        </Providers>
      </NextIntlClientProvider>
      <BreadcrumbSchema
        locale={locale}
        pathname={pathname}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrg) }}
      />
    </>
  );
}

import { DOWNLOAD_LINKS, SITE_URL, STORE_LISTINGS, defined } from '@/lib/config/config';
import { getTranslations } from 'next-intl/server';
import { getPricingCatalog } from '@/lib/pricing/catalog';
import { usdAmount } from '@/lib/pricing/format';
import { localizedUrl } from '@/lib/seo/urls';
import { PLATFORM_LIST_PARAMS } from '@/lib/download/store-links';

const baseUrl = SITE_URL;

/** The company that runs the service, as its Terms and Privacy Policy name it. */
export const ORGANIZATION_COMPANY = {
  legalName: 'FUNDAMENTAL PROJECTS S.R.L.',
  foundingDate: '2024',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'B-dul PIPERA, Nr. 198/4, Bloc L3B3, Scara 3, Etaj 1, Ap. 20',
    addressLocality: 'Oraş Voluntari',
    addressRegion: 'Ilfov',
    addressCountry: 'RO',
  },
};

/** The organisation's logo for structured data: the square app icon (app/icon.png, 512×512). */
export const ORGANIZATION_LOGO = {
  '@type': 'ImageObject',
  url: `${baseUrl}/icon.png`,
  width: 512,
  height: 512,
};

// Every purchasable plan as one list, built from the canonical price list.
// Both the site-wide AggregateOffer and the pricing page OfferCatalog render
// from it, so an offer (and its price) is described exactly once.
type PlanOffer = { slug: string; name: string; price: string; unitCode?: 'MON' | 'ANN' };

function planOffers(): PlanOffer[] {
  const { subscriptions } = getPricingCatalog();
  return [
    { slug: 'free-plan', name: 'Free Plan', price: '0' },
    { slug: 'basic-monthly', name: 'Basic – Monthly', price: usdAmount(subscriptions.basic.month), unitCode: 'MON' },
    {
      slug: 'premium-monthly',
      name: 'Premium – Monthly',
      price: usdAmount(subscriptions.premium.month),
      unitCode: 'MON',
    },
    { slug: 'basic-yearly', name: 'Basic – Yearly', price: usdAmount(subscriptions.basic.year), unitCode: 'ANN' },
    { slug: 'premium-yearly', name: 'Premium – Yearly', price: usdAmount(subscriptions.premium.year), unitCode: 'ANN' },
  ];
}

function toOffer({ name, price, unitCode }: PlanOffer, locale: string) {
  return {
    '@type': 'Offer',
    name,
    price,
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
    url: localizedUrl(locale, '/pricing'),
    ...(unitCode && {
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price,
        priceCurrency: 'USD',
        referenceQuantity: {
          '@type': 'QuantitativeValue',
          value: '1',
          unitCode, // MON = per month, ANN = per year
        },
      },
    }),
  };
}

/** Site-wide AggregateOffer for the SoftwareApplication node; the offers link to the pricing page in `locale`. */
export function getAggregateOfferJsonLd(locale: string) {
  const offers = planOffers();
  const amounts = offers.map((o) => Number(o.price));
  return {
    '@type': 'AggregateOffer',
    priceCurrency: 'USD',
    lowPrice: String(Math.min(...amounts)),
    highPrice: usdAmount(Math.max(...amounts)),
    offerCount: offers.length,
    offers: offers.map((offer) => toOffer(offer, locale)),
  };
}

export type FaqEntry = { question: string; answer: string };

/** A FAQPage of the questions a page shows; link markup in an answer (`[text]` or `[text](/path)`) becomes its text. */
export function faqPageJsonLd(entries: FaqEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: entries.map((e) => ({
      '@type': 'Question',
      name: e.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: e.answer.replace(/\[([^\]]+)\](\([^)\s]*\))?/g, '$1'),
      },
    })),
  };
}

/** A free tool of the site that runs in the browser, as a WebApplication; `pageUrl` is its canonical address. */
export function webApplicationJsonLd(pageUrl: string, tool: { name: string; description: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${pageUrl}#tool`,
    name: tool.name,
    url: pageUrl,
    applicationCategory: 'SecurityApplication',
    operatingSystem: 'Web Browser',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: tool.description,
  };
}

/** The FAQs of the messages: the full one (pricing page) and the short one of the home page. */
export type FaqNamespace = 'Home.FAQ' | 'Home.Questions';

/**
 * The questions of a FAQ in `locale`, as its section shows them: the answers' figures come from the
 * catalogue (the free allowance, the device limits), the company's name from ORGANIZATION_COMPANY.
 */
export async function getFaqEntries(locale: string, namespace: FaqNamespace): Promise<FaqEntry[]> {
  const t = await getTranslations({ locale, namespace });
  const { free, basic, premium } = getPricingCatalog().planCopy;
  const values = {
    ...free,
    ...PLATFORM_LIST_PARAMS,
    basicDevices: basic.maxDevices,
    premiumDevices: premium.maxDevices,
    company: ORGANIZATION_COMPANY.legalName,
  };
  return (t.raw('items') as FaqEntry[]).map((item, i) => ({
    question: item.question,
    answer: t(`items.${i}.answer`, values),
  }));
}

/** The FAQ of the page's locale (`Home.FAQ`, as the FAQ section shows it), figures from the catalogue. */
export async function getFaqJsonLd(locale: string) {
  return faqPageJsonLd(await getFaqEntries(locale, 'Home.FAQ'));
}

/**
 * A WebPage node for a page in `locale` (`path` inside the locale): its title, description and
 * language, and `dateModified` when the page states the day its content last changed.
 */
export function webPageJsonLd(
  locale: string,
  path: string,
  page: { name: string; description: string; inLanguage: string; dateModified?: string },
) {
  const { dateModified, ...rest } = page;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url: localizedUrl(locale, path),
    ...rest,
    ...(dateModified && { dateModified }),
  };
}

/** A BreadcrumbList from the page's trail in `locale`, first item first; `path` is the page inside the locale ('/', '/vpn-for'). */
export function breadcrumbJsonLd(locale: string, trail: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: localizedUrl(locale, item.path),
    })),
  };
}

export function getDownloadPageJsonLd(locale: string) {
  const vpnAppId = `${baseUrl}/#vpnapp`;
  const websiteId = `${baseUrl}/#website`;
  const pageUrl = localizedUrl(locale, '/download');
  // Windows is named only when its download is configured.
  const platforms = DOWNLOAD_LINKS.windows ? 'iOS, Android, macOS and Windows' : 'iOS, Android and macOS';
  // The direct downloads: the files themselves, not store listings.
  const downloadUrls = defined([DOWNLOAD_LINKS.androidApk, DOWNLOAD_LINKS.windows]);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': pageUrl,
        url: pageUrl,
        inLanguage: locale,
        name: 'Download Duality VPN',
        description: `Download Duality VPN for ${platforms}. Stay private and secure on any device.`,
        isPartOf: { '@id': websiteId },
        about: { '@id': vpnAppId },
        mainEntity: { '@id': vpnAppId },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': vpnAppId,
        name: 'Duality VPN',
        applicationCategory: 'SecurityApplication',
        operatingSystem: defined(['macOS', 'iOS', 'Android', DOWNLOAD_LINKS.windows ? 'Windows' : undefined]),
        ...(downloadUrls.length > 0 && { downloadUrl: downloadUrls }),
        // An offer is listed only when its store listing or download is configured.
        offers: [
          { name: 'Duality VPN for iOS', category: 'mobile', url: STORE_LISTINGS.appStore },
          { name: 'Duality VPN for Android', category: 'mobile', url: STORE_LISTINGS.googlePlay },
          { name: 'Duality VPN for macOS', category: 'desktop', url: STORE_LISTINGS.appStore },
          { name: 'Duality VPN for Windows (beta)', category: 'desktop', url: DOWNLOAD_LINKS.windows },
        ]
          .filter((offer) => offer.url !== undefined)
          .map((offer) => ({
            '@type': 'Offer',
            ...offer,
            price: '0',
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
          })),
      },
    ],
  };
}
export function getPricingPageJsonLd(locale: string) {
  const pageUrl = localizedUrl(locale, '/pricing');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      // Pricing WebPage
      {
        '@type': 'WebPage',
        '@id': pageUrl,
        url: pageUrl,
        name: 'Pricing – Duality VPN',
        inLanguage: locale,
        isPartOf: {
          '@id': `${baseUrl}/#website`,
        },
        about: {
          '@id': `${baseUrl}/#vpnapp`,
        },
      },

      // Offer catalog for all plans
      {
        '@type': 'OfferCatalog',
        '@id': `${pageUrl}#offers`,
        name: 'Duality VPN Pricing Plans',
        url: pageUrl,
        itemListElement: planOffers().map((offer, index) => ({
          ...toOffer(offer, locale),
          '@id': `${pageUrl}#${offer.slug}`,
          position: index + 1,
          itemOffered: {
            '@id': `${baseUrl}/#vpnapp`,
          },
        })),
      },
    ],
  };
}

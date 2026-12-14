import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import { SERVER_LOCATIONS, getServerLocationBySlug, isRetiredServerSlug } from '@/data/server-locations';
import { SITE_URL } from '@/lib/config/config';
import { localizedUrl } from '@/lib/seo/urls';
import { buildPageMetadata } from '@/lib/metadata';
import { PLATFORM_LIST_PARAMS } from '@/lib/download/store-links';

const baseUrl = SITE_URL;

async function getCountryTranslations(slug: string) {
  const t = await getTranslations('ServerPage');
  const names = {
    country: t(`countries.${slug}.name`),
    inCountry: t(`countries.${slug}.in`),
    fromCountry: t(`countries.${slug}.from`),
    forCountry: t(`countries.${slug}.for`),
  };
  return { t, names };
}

export function generateStaticParams() {
  return SERVER_LOCATIONS.map((loc) => ({ country: loc.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string }>;
}): Promise<Metadata> {
  const { country } = await params;
  const loc = getServerLocationBySlug(country);
  if (!loc) return { title: 'Not found' };

  const { t, names } = await getCountryTranslations(loc.slug);

  return buildPageMetadata({
    title: t('metaTitle', names),
    description: t('metaDescription', names),
    social: { title: t('ogTitle', names), description: t('ogDescription', names) },
  });
}

export default async function CountryServerPage({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  const loc = getServerLocationBySlug(country);
  const locale = await getLocale();
  const localePath = `/${locale}`;
  const tBreadcrumbs = await getTranslations('Breadcrumbs');
  if (!loc) {
    // A country whose page was retired (no live server) leads to the list of real locations;
    // a slug that never had a page does not exist.
    if (isRetiredServerSlug(country)) permanentRedirect(`${localePath}/servers`);
    notFound();
  }
  const { t, names } = await getCountryTranslations(loc.slug);
  const notableFor = t.raw(`countries.${loc.slug}.notableFor`) as string[];

  // The page's only BreadcrumbList: BreadcrumbSchema in the layout skips /servers/<country>.
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Duality VPN',
        item: localizedUrl(locale, '/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: t('locations'),
        item: `${baseUrl}${localePath}/servers`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: t('countryVpn', names),
        item: `${baseUrl}${localePath}/servers/${loc.slug}`,
      },
    ],
  };

  const placeSchema = {
    '@context': 'https://schema.org',
    '@type': 'Country',
    name: names.country,
    identifier: loc.iso2,
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: t('serverQuestion', names),
        acceptedAnswer: {
          '@type': 'Answer',
          text: t('serverAnswer', names),
        },
      },
      {
        '@type': 'Question',
        name: t('legalQuestion', names),
        acceptedAnswer: {
          '@type': 'Answer',
          text: t('legalAnswer'),
        },
      },
      {
        '@type': 'Question',
        name: t('accessQuestion', names),
        acceptedAnswer: {
          '@type': 'Answer',
          text: t('accessAnswer', names),
        },
      },
    ],
  };

  return (
    <>
      <article
        style={{
          maxWidth: 880,
          margin: '0 auto',
          padding: '64px 24px 96px',
          lineHeight: 1.65,
        }}
      >
        <nav
          aria-label={tBreadcrumbs('aria')}
          style={{ fontSize: '0.85rem', opacity: 0.65, marginBottom: '0.75rem' }}
        >
          <a
            href={localePath}
            style={{ color: 'inherit' }}
          >
            Duality VPN
          </a>{' '}
          ›{' '}
          <a
            href={`${localePath}/servers`}
            style={{ color: 'inherit' }}
          >
            {t('locations')}
          </a>{' '}
          › <span>{names.country}</span>
        </nav>

        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.4rem' }}>
          {t('title', names)}
        </h1>
        <p style={{ opacity: 0.75, marginBottom: '2rem' }}>{t('intro', { ...names, iso2: loc.iso2 })}</p>

        <h2 style={{ fontSize: '1.4rem', marginTop: '1.5rem' }}>
          {t('reasonsHeading', names)}
        </h2>
        <ul>
          {notableFor.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
          <li>{t('reasonPrivacy')}</li>
          <li>{t('reasonWifi', names)}</li>
        </ul>

        <h2 style={{ fontSize: '1.4rem', marginTop: '2rem' }}>
          {t('connectHeading', names)}
        </h2>
        <ol>
          <li>
            {t.rich('connectDownload', {
              ...PLATFORM_LIST_PARAMS,
              link: (chunks) => (
                <a
                  href={`${localePath}/download`}
                  style={{ color: 'inherit' }}
                >
                  {chunks}
                </a>
              ),
            })}
          </li>
          <li>{t('connectSignIn')}</li>
          <li>{t.rich('connectChoose', { ...names, strong: (chunks) => <strong>{chunks}</strong> })}</li>
          <li>{t('connectDone', names)}</li>
        </ol>

        <h2 style={{ fontSize: '1.4rem', marginTop: '2rem' }}>
          {t('faqHeading')}
        </h2>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '0.25rem' }}>{t('serverQuestion', names)}</h3>
        <p>{t('serverAnswer', names)}</p>

        <h3 style={{ fontSize: '1.05rem', marginBottom: '0.25rem' }}>{t('legalQuestion', names)}</h3>
        <p>{t('legalAnswer')}</p>

        <h3 style={{ fontSize: '1.05rem', marginBottom: '0.25rem' }}>{t('accessQuestion', names)}</h3>
        <p>{t('accessAnswer', names)}</p>

        <p style={{ marginTop: '2.5rem' }}>
          <a href={`${localePath}/servers`}>{t('allLocations')}</a>
          {' · '}
          <a href={`${localePath}/pricing`}>{t('seePricing')}</a>
        </p>
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(placeSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}

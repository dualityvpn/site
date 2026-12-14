import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import {
  SERVER_LOCATIONS_BY_REGION,
  SERVER_LOCATIONS,
} from '@/data/server-locations';
import { SITE_URL } from '@/lib/config/config';
import { buildPageMetadata } from '@/lib/metadata';

const baseUrl = SITE_URL;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('ServerPage.index');
  return buildPageMetadata({ title: t('metaTitle'), description: t('metaDescription') });
}

export default async function ServersIndex() {
  const locale = await getLocale();
  const localePath = `/${locale}`;
  const t = await getTranslations('ServerPage');

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: t('index.listName'),
    numberOfItems: SERVER_LOCATIONS.length,
    itemListElement: SERVER_LOCATIONS.map((loc, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${baseUrl}${localePath}/servers/${loc.slug}`,
      name: t('countryVpn', {
        country: t(`countries.${loc.slug}.name`),
        forCountry: t(`countries.${loc.slug}.for`),
      }),
    })),
  };

  return (
    <>
      <article
        style={{
          maxWidth: 1080,
          margin: '0 auto',
          padding: '64px 24px 96px',
          lineHeight: 1.6,
        }}
      >
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
          {t('index.title')}
        </h1>
        <p style={{ opacity: 0.75, marginBottom: '2rem', maxWidth: 720 }}>
          {t('index.intro', { count: SERVER_LOCATIONS.length })}
        </p>

        {(Object.keys(SERVER_LOCATIONS_BY_REGION) as Array<keyof typeof SERVER_LOCATIONS_BY_REGION>)
          .sort()
          .map((region) => (
            <section
              key={region}
              style={{ marginTop: '2.25rem' }}
            >
              <h2 style={{ fontSize: '1.35rem', marginBottom: '0.75rem' }}>{t(`index.regions.${region}`)}</h2>
              <ul
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                  gap: '0.65rem',
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                }}
              >
                {SERVER_LOCATIONS_BY_REGION[region]
                  .slice()
                  .sort((a, b) => t(`countries.${a.slug}.name`).localeCompare(t(`countries.${b.slug}.name`), locale))
                  .map((loc) => (
                    <li key={loc.slug}>
                      <a
                        href={`${localePath}/servers/${loc.slug}`}
                        style={{
                          display: 'block',
                          padding: '0.7rem 0.9rem',
                          border: '1px solid rgba(255,255,255,0.12)',
                          borderRadius: 10,
                          textDecoration: 'none',
                          color: 'inherit',
                        }}
                      >
                        {t('title', { forCountry: t(`countries.${loc.slug}.for`) })}
                      </a>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
    </>
  );
}

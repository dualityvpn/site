import clsx from 'clsx';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import type { Locale } from '@/i18n/locales';
import { SERVER_LOCATIONS, SERVER_LOCATIONS_BY_REGION, type ServerLocation } from '@/data/server-locations';
import type { ServersContent } from '@/lib/servers/content';
import { breadcrumbJsonLd, faqPageJsonLd } from '@/lib/seo/schema';
import { localizedUrl } from '@/lib/seo/urls';
import LandingBlock from '@/components/LandingPage/LandingBlock';
import LandingText from '@/components/LandingPage/LandingText';
// The one column of text of the landing pages.
import shared from '@/components/LandingPage/LandingPage.module.scss';
import styles from './ServersPage.module.scss';

type Props = { locale: Locale; content: ServersContent | null };

/**
 * /servers: every country with a live server (data/server-locations.ts), one row each with the slug as
 * its anchor, and the operator's text around the table (lib/servers/content.ts). Without the text the
 * page is the table of countries and regions under the heading of the messages.
 */
export default async function ServersPage({ locale, content }: Props) {
  const t = await getTranslations({ locale, namespace: 'ServerPage' });
  const tNav = await getTranslations({ locale, namespace: 'Nav' });
  const tBreadcrumbs = await getTranslations({ locale, namespace: 'Breadcrumbs' });
  const title = content?.h1 ?? t('index.title');
  const countryName = (loc: ServerLocation) => t(`countries.${loc.slug}.name`);

  // By region, then by the country's name in the page's language.
  const rows = (Object.keys(SERVER_LOCATIONS_BY_REGION) as ServerLocation['region'][])
    .sort()
    .flatMap((region) =>
      SERVER_LOCATIONS_BY_REGION[region].slice().sort((a, b) => countryName(a).localeCompare(countryName(b), locale)),
    );

  const pageUrl = localizedUrl(locale, '/servers');
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: t('index.listName'),
    numberOfItems: rows.length,
    itemListElement: rows.map((loc, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${pageUrl}#${loc.slug}`,
      name: countryName(loc),
    })),
  };
  const trail = [
    { name: tNav('home'), path: '/' },
    { name: title, path: '/servers' },
  ];

  return (
    <>
      <article className={shared.article}>
        <nav
          aria-label={tBreadcrumbs('aria')}
          className={shared.breadcrumbs}
        >
          <Link href="/">{tNav('home')}</Link> › <span>{title}</span>
        </nav>

        <h1 className={shared.title}>{title}</h1>
        {content ? (
          content.lead.map((paragraph) => (
            <p
              key={paragraph}
              className={shared.lead}
            >
              <LandingText
                text={paragraph}
                locale={locale}
              />
            </p>
          ))
        ) : (
          <p className={shared.lead}>{t('index.intro', { count: SERVER_LOCATIONS.length })}</p>
        )}

        <div className={styles.tableWrap}>
          <table className={clsx(styles.table, content && styles.withText)}>
            <thead>
              <tr>
                <th scope="col">{t('index.columns.country')}</th>
                <th scope="col">{t('index.columns.region')}</th>
                {content && (
                  <>
                    <th scope="col">{t('index.columns.closestFor')}</th>
                    <th scope="col">{t('index.columns.useFor')}</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((loc) => (
                <tr
                  key={loc.slug}
                  id={loc.slug}
                >
                  <th scope="row">{countryName(loc)}</th>
                  <td>{t(`index.regions.${loc.region}`)}</td>
                  {content && (
                    <>
                      <td>{content.countries[loc.slug].closestFor}</td>
                      <td>
                        <LandingText
                          text={content.countries[loc.slug].useFor}
                          locale={locale}
                        />
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {content?.sections.map((section) => (
          <section
            key={section.heading}
            className={shared.section}
          >
            <h2>{section.heading}</h2>
            {section.blocks.map((block, i) => (
              <LandingBlock
                key={i}
                block={block}
                locale={locale}
              />
            ))}
          </section>
        ))}

        {content && (
          <section className={shared.section}>
            <h2>{content.faqHeading}</h2>
            {content.faq.map((entry) => (
              <div
                key={entry.question}
                className={shared.faqEntry}
              >
                <h3>{entry.question}</h3>
                <p>
                  <LandingText
                    text={entry.answer}
                    locale={locale}
                  />
                </p>
              </div>
            ))}
          </section>
        )}
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(locale, trail)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      {content && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd(content.faq)) }}
        />
      )}
    </>
  );
}

import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import type { Locale } from '@/i18n/locales';
import { landingPageLocales, landingPath, type LandingKind } from '@/data/landing-pages';
import { getLandingContent, getLandingUi, landingTextLocale, publishedLandingPages } from '@/lib/landing/content';
import { breadcrumbJsonLd } from '@/lib/seo/schema';
import { localizedUrl } from '@/lib/seo/urls';
import LandingSection from './LandingSection';
import NextSteps from './NextSteps';
import styles from './LandingPage.module.scss';

type Props = { kind: LandingKind; locale: Locale };

/** The hub page of a kind of landing page (/vpn-for, ...): every page of the kind with its summary. */
export default async function LandingHub({ kind, locale }: Props) {
  const textLocale = landingTextLocale(locale);
  const ui = await getLandingUi(textLocale);
  const tBreadcrumbs = await getTranslations({ locale: textLocale, namespace: 'Breadcrumbs' });
  const hub = ui.hubs[kind];
  const pages = await Promise.all(
    // A page written for fewer languages is listed only in the hubs of those languages.
    publishedLandingPages(kind)
      .filter((page) => landingPageLocales(page).includes(textLocale))
      .map(async (page) => {
        const content = await getLandingContent(page, textLocale);
        return { path: landingPath(page), label: content.navLabel, summary: content.summary };
      }),
  );

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: hub.h1,
    numberOfItems: pages.length,
    itemListElement: pages.map((page, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: localizedUrl(locale, page.path),
      name: page.label,
    })),
  };
  const trail = [
    { name: ui.home, path: '/' },
    { name: hub.navLabel, path: `/${kind}` },
  ];

  return (
    <>
      <article
        className={styles.article}
        lang={textLocale}
      >
        <nav
          aria-label={tBreadcrumbs('aria')}
          className={styles.breadcrumbs}
        >
          <Link href="/">{ui.home}</Link> › <span>{hub.navLabel}</span>
        </nav>
        <h1 className={styles.title}>{hub.h1}</h1>
        {hub.answer && (
          <LandingSection
            section={hub.answer}
            locale={textLocale}
          />
        )}
        <p className={styles.lead}>{hub.intro}</p>
        <ul className={styles.cards}>
          {pages.map((page) => (
            <li key={page.path}>
              <Link href={page.path}>{page.label}</Link>
              <p>{page.summary}</p>
            </li>
          ))}
        </ul>
        <NextSteps
          ui={ui}
          locale={textLocale}
        />
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(locale, trail)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
      />
    </>
  );
}

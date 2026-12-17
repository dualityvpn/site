import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import type { Locale } from '@/i18n/locales';
import { landingPath, type LandingPage as LandingPageEntry } from '@/data/landing-pages';
import { getLandingContent, getLandingUi, isLandingPublished, landingTextLocale } from '@/lib/landing/content';
import { blogPostLocale, getPostBySlug } from '@/lib/blog/getPostBySlug';
import { storeLinksFor } from '@/lib/download/store-links';
import { getLandingStatus, landingModified } from '@/lib/landing/status';
import { breadcrumbJsonLd, faqPageJsonLd, webPageJsonLd } from '@/lib/seo/schema';
import ButtonLink from '@/ui/Button/ButtonLink';
import LandingBlock from './LandingBlock';
import LandingStatus from './LandingStatus';
import LandingText from './LandingText';
import NextSteps from './NextSteps';
import styles from './LandingPage.module.scss';

type Props = { page: LandingPageEntry; locale: Locale };

/** A landing page (data/landing-pages.ts) in the language of the locale, or in English. */
export default async function LandingPage({ page, locale }: Props) {
  const textLocale = landingTextLocale(locale, page);
  const tBreadcrumbs = await getTranslations({ locale: textLocale, namespace: 'Breadcrumbs' });
  const [content, ui, related] = await Promise.all([
    getLandingContent(page, textLocale),
    getLandingUi(textLocale),
    Promise.all(
      page.related.filter(isLandingPublished).map(async (ref) => ({
        path: landingPath(ref),
        label: (await getLandingContent(ref, landingTextLocale(textLocale, ref))).navLabel,
      })),
    ),
  ]);
  const posts = (
    await Promise.all(
      page.blog.map(async (slug) => {
        const postLocale = blogPostLocale(slug, locale);
        const post = await getPostBySlug(slug, postLocale);
        return post && { slug, title: post.title, locale: postLocale };
      }),
    )
  ).filter((post) => post !== null);
  const tDownload = await getTranslations({ locale: textLocale, namespace: 'Download' });
  const stores = page.platform ? storeLinksFor(page.platform, `${page.kind}-${page.slug}`) : [];
  const hub = ui.hubs[page.kind];
  const status = getLandingStatus(page);

  const trail = [
    { name: ui.home, path: '/' },
    { name: hub.navLabel, path: `/${page.kind}` },
    { name: content.navLabel, path: landingPath(page) },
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
          <Link href="/">{ui.home}</Link> › <Link href={`/${page.kind}`}>{hub.navLabel}</Link> ›{' '}
          <span>{content.navLabel}</span>
        </nav>

        <h1 className={styles.title}>{content.h1}</h1>
        {content.lead.map((paragraph) => (
          <p
            key={paragraph}
            className={styles.lead}
          >
            <LandingText
              text={paragraph}
              locale={locale}
            />
          </p>
        ))}

        {status && (
          <LandingStatus
            status={status}
            locale={textLocale}
          />
        )}

        {stores.length > 0 && (
          <section className={styles.stores}>
            <h2>{ui.downloadHeading}</h2>
            <ul>
              {stores.map(({ href, label }) => (
                <li key={label}>
                  <ButtonLink
                    href={href}
                    theme="black"
                    size="small"
                  >
                    {tDownload(label)}
                  </ButtonLink>
                </li>
              ))}
            </ul>
          </section>
        )}

        {content.sections.map((section) => (
          <section
            key={section.heading}
            className={styles.section}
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

        <section className={styles.section}>
          <h2>{ui.faqHeading}</h2>
          {content.faq.map((entry) => (
            <div
              key={entry.question}
              className={styles.faqEntry}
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

        {related.length > 0 && (
          <section className={styles.section}>
            <h2>{ui.relatedHeading}</h2>
            <ul className={styles.linkList}>
              {related.map(({ path, label }) => (
                <li key={path}>
                  <Link href={path}>{label}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {posts.length > 0 && (
          <section className={styles.section}>
            <h2>{ui.blogHeading}</h2>
            <ul className={styles.linkList}>
              {posts.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    locale={post.locale}
                  >
                    {post.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <NextSteps
          ui={ui}
          locale={textLocale}
          currentPath={landingPath(page)}
        />
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            webPageJsonLd(locale, landingPath(page), {
              name: content.h1,
              description: content.metaDescription,
              inLanguage: textLocale,
              dateModified: landingModified(content.updated, status),
            }),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(locale, trail)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageJsonLd(content.faq)),
        }}
      />
    </>
  );
}

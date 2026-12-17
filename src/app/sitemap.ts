import { MetadataRoute } from 'next';
import { defaultLocale, locales, type Locale } from '@/i18n/locales';
import { pageTextLocales } from '@/i18n/page-text-locales';
import { getAllPosts } from '@/lib/blog/getAllPosts';
import { getPostLocales } from '@/lib/blog/getPostBySlug';
import { landingPageLocales, landingPath } from '@/data/landing-pages';
import { landingUpdated, publishedLandingKinds, publishedLandingPages } from '@/lib/landing/content';
import { getLandingStatus, landingModified } from '@/lib/landing/status';
import { isPartnersPublished, isPartnerTermsPublished } from '@/lib/partners/content';
import { isCreatorsPublished } from '@/lib/creators/content';
import { isRouterGuidePublished } from '@/lib/router/content';
import { isBusinessPublished } from '@/lib/business/content';
import { localizedUrl } from '@/lib/seo/urls';
import { DNS_LEAK_TEST_ENABLED, DNS_LEAK_TEST_PATH, IP_LEAK_TEST_PATH, WHAT_IS_MY_IP_PATH } from '@/data/tools';

/** hreflang of a page: each locale it is written in, and x-default (English, or its first locale). */
function alternates(pagePath: string, pageLocales: readonly Locale[]) {
  const xDefault = pageLocales.includes(defaultLocale) ? defaultLocale : pageLocales[0];
  return {
    languages: {
      ...Object.fromEntries(pageLocales.map((locale) => [locale, localizedUrl(locale, pagePath)])),
      'x-default': localizedUrl(xDefault, pagePath),
    },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  // Static routes with priorities
  const routes = [
    { path: '/', priority: 1.0, changefreq: 'daily' as const },
    { path: '/download', priority: 0.8, changefreq: 'weekly' as const },
    { path: '/pricing', priority: 0.8, changefreq: 'weekly' as const },
    { path: '/routing', priority: 0.8, changefreq: 'weekly' as const },
    { path: '/blog', priority: 0.8, changefreq: 'weekly' as const },
    { path: '/contact-us', priority: 0.8, changefreq: 'weekly' as const },
    { path: '/abuse', priority: 0.8, changefreq: 'weekly' as const },
    { path: '/tos', priority: 0.8, changefreq: 'weekly' as const },
    { path: '/privacy', priority: 0.8, changefreq: 'weekly' as const },
    { path: '/white-paper', priority: 0.8, changefreq: 'weekly' as const },
    { path: '/press', priority: 0.7, changefreq: 'monthly' as const },
    { path: WHAT_IS_MY_IP_PATH, priority: 0.8, changefreq: 'monthly' as const },
    { path: '/servers', priority: 0.8, changefreq: 'weekly' as const },
    { path: IP_LEAK_TEST_PATH, priority: 0.7, changefreq: 'monthly' as const },
    // The DNS leak test once its service is configured (data/tools.ts)
    ...(DNS_LEAK_TEST_ENABLED ? [{ path: DNS_LEAK_TEST_PATH, priority: 0.7, changefreq: 'monthly' as const }] : []),
    // The hubs of the landing pages that have pages (none without the private assets)
    ...publishedLandingKinds().map((kind) => ({ path: `/${kind}`, priority: 0.7, changefreq: 'monthly' as const })),
    // The partner page once its text is in place (lib/partners/content.ts)
    ...(isPartnersPublished() ? [{ path: '/partners', priority: 0.5, changefreq: 'monthly' as const }] : []),
    // The program's terms once they are in place, with every term filled in (lib/partners/content.ts)
    ...(isPartnerTermsPublished() ? [{ path: '/partners/terms', priority: 0.4, changefreq: 'monthly' as const }] : []),
    // The media kit for a paid integration once its text is in place (lib/creators/content.ts)
    ...(isCreatorsPublished() ? [{ path: '/creators', priority: 0.5, changefreq: 'monthly' as const }] : []),
    // The router guide once its text is in place (lib/router/content.ts)
    ...(isRouterGuidePublished() ? [{ path: '/router', priority: 0.6, changefreq: 'monthly' as const }] : []),
    // The page for companies once its text is in place, under the locales it is written in (lib/business/content.ts)
    ...(isBusinessPublished() ? [{ path: '/business', priority: 0.5, changefreq: 'monthly' as const }] : []),
  ];

  // A page is listed only under the locales that have its own text (see page-text-locales).
  const staticEntries = routes.flatMap((route) =>
    pageTextLocales(route.path).map((locale) => ({
      url: localizedUrl(locale, route.path),
      changeFrequency: route.changefreq,
      priority: route.priority,
      alternates: alternates(route.path, pageTextLocales(route.path)),
    })),
  );

  // Blog posts, under the locales each one is written in (a locale without posts of its own lists
  // the English ones, whose addresses there open the English article: no entries for them)
  const blogEntries = locales.flatMap((locale) =>
    getAllPosts(locale)
      .filter((post) => getPostLocales(post.slug).includes(locale))
      .map((post) => {
        const path = `/blog/${post.slug}`;
        return {
          url: localizedUrl(locale, path),
          lastModified: new Date(post.updated),
          changeFrequency: 'monthly' as const,
          priority: 0.7,
          alternates: alternates(path, getPostLocales(post.slug)),
        };
      }),
  );

  // The landing pages whose text is in place, under the languages they are written in
  const landingEntries = publishedLandingPages().flatMap((page) => {
    const path = landingPath(page);
    const pageLocales = landingPageLocales(page);
    const status = getLandingStatus(page);
    return pageLocales.map((locale) => {
      const updated = landingModified(landingUpdated(page, locale), status);
      return {
        url: localizedUrl(locale, path),
        ...(updated ? { lastModified: new Date(updated) } : {}),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
        alternates: alternates(path, pageLocales),
      };
    });
  });

  return [...staticEntries, ...blogEntries, ...landingEntries];
}

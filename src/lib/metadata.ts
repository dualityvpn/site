import { getLocale, getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/config/config';
import { ogLocales, type Locale } from '@/i18n/locales';
import { canonicalLocale, pageTextLocales } from '@/i18n/page-text-locales';
import { getRequestPagePath, localizedUrl } from '@/lib/seo/urls';

type PageKey =
  | 'abuse'
  | 'whatIsMyIp'
  | 'whitePaper'
  | 'privacy'
  | 'routing'
  | 'tos'
  | 'contactUs'
  | 'download'
  | 'blog'
  | 'home'
  | 'pricing'
  | 'ipLeakTest'
  | 'dnsLeakTest';

const BASE_URL = SITE_URL;
const OG_IMAGES: Partial<Record<PageKey, string>> = {
  pricing: '/assets/images/og/duality-pricing.png',
};
const DEFAULT_OG_IMAGE = '/assets/images/og/duality-home.png';

type SocialImage = { url: string; width?: number; height?: number };

/** One of the site's social cards (public/assets/images/og), all 1200×630. */
const socialCard = (path: string): SocialImage => ({ url: `${BASE_URL}${path}`, width: 1200, height: 630 });

export type PageMetadataInput = {
  title: string;
  description: string;
  /** What a shared link shows, when it differs from the search result. */
  social?: { title: string; description: string };
  /** The preview image (absolute URL); the home social card by default. */
  image?: SocialImage;
  /** The locales the page exists in, when that is not every locale it has text in (a blog post). */
  locales?: readonly Locale[];
  /** An article (a blog post): og:type article with its dates, ISO 8601. */
  article?: { publishedTime?: string; modifiedTime?: string };
};

/**
 * Title, description, Open Graph and Twitter card of the requested page. og:url is the page's
 * canonical address (with its locale) and og:locale its language; og:locale:alternate lists the
 * other locales the page is written in.
 */
export async function buildPageMetadata({
  title,
  description,
  social = { title, description },
  image = socialCard(DEFAULT_OG_IMAGE),
  locales,
  article,
}: PageMetadataInput): Promise<Metadata> {
  const requestLocale = await getLocale();
  const pagePath = await getRequestPagePath(requestLocale);
  const locale = canonicalLocale(requestLocale, pagePath);

  const openGraph = {
    siteName: 'Duality VPN',
    title: social.title,
    description: social.description,
    url: localizedUrl(locale, pagePath),
    locale: ogLocales[locale],
    alternateLocale: (locales ?? pageTextLocales(pagePath)).filter((l) => l !== locale).map((l) => ogLocales[l]),
    images: [image],
  };

  return {
    title,
    description,
    openGraph: article ? { ...openGraph, type: 'article', ...article } : { ...openGraph, type: 'website' },
    twitter: {
      card: 'summary_large_image',
      title: social.title,
      description: social.description,
      images: [image.url],
    },
  };
}

/**
 * The metadata of a page whose texts are under Metadata.<pageKey> in the messages: title,
 * description, and social.title / social.description when a shared link shows other text.
 */
export async function getPageMetadata(pageKey: PageKey): Promise<Metadata> {
  const t = await getTranslations(`Metadata.${pageKey}`);
  return buildPageMetadata({
    title: t('title'),
    description: t('description'),
    social: t.has('social') ? { title: t('social.title'), description: t('social.description') } : undefined,
    image: socialCard(OG_IMAGES[pageKey] ?? DEFAULT_OG_IMAGE),
  });
}

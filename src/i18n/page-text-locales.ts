import { defaultLocale, locales, type Locale } from './locales';
import { LANDING_KINDS, LANDING_LOCALES, landingPageLocales, type LandingKind } from '@/data/landing-pages';
import { PARTNER_LOCALES } from '@/data/partners';
import { BUSINESS_LOCALES } from '@/data/business';

// Pages whose body text is written in fewer languages than the site has. Under the other
// locales they show the English text, so those addresses point to the English page as their
// canonical and stay out of the sitemap and of hreflang. The landing pages and their hubs
// (data/landing-pages.ts) are written in LANDING_LOCALES, the partner page and its terms in
// PARTNER_LOCALES, the media kit (/creators) in English only. /business is written in
// BUSINESS_LOCALES and answers 404 under the others; links to it from those locales open the English page.
const PAGE_TEXT_LOCALES: Record<string, readonly Locale[]> = {
  '/tos': ['en', 'ru'],
  '/privacy': ['en', 'ru'],
  '/white-paper': ['en'],
  '/press': ['en'],
  '/partners': PARTNER_LOCALES,
  '/partners/terms': PARTNER_LOCALES,
  '/creators': ['en'],
  '/business': BUSINESS_LOCALES,
};

/** The locales a page has its own text in; every locale for a page that is not listed. */
export function pageTextLocales(pagePath: string): readonly Locale[] {
  const [, first, slug] = pagePath.split('/');
  const kind = LANDING_KINDS.find((k): k is LandingKind => k === first);
  if (PAGE_TEXT_LOCALES[pagePath]) return PAGE_TEXT_LOCALES[pagePath];
  if (!kind) return locales;
  return slug ? landingPageLocales({ kind, slug }) : LANDING_LOCALES;
}

/** The locale whose text a page shows: its own when the page is written in it, else English. */
export function canonicalLocale(locale: string, pagePath: string): Locale {
  return pageTextLocales(pagePath).find((textLocale) => textLocale === locale) ?? defaultLocale;
}

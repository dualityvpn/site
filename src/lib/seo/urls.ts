import { headers } from 'next/headers';
import { SITE_URL } from '@/lib/config/config';
import { defaultLocale, type Locale } from '@/i18n/locales';
import { pageTextLocales } from '@/i18n/page-text-locales';

/** Absolute address of a page in a locale: ('ru', '/pricing') → https://dualityvpn.io/ru/pricing; '/' is the locale's home. */
export function localizedUrl(locale: string, pagePath: string): string {
  return `${SITE_URL}/${locale}${pagePath === '/' ? '' : pagePath}`;
}

/** The locale whose text a page shows: its own when the page is written in it, else English. */
export function canonicalLocale(locale: string, pagePath: string): Locale {
  return pageTextLocales(pagePath).find((textLocale) => textLocale === locale) ?? defaultLocale;
}

/** The address search engines index for a page seen in a locale (a page in English only: the English one). */
export function canonicalUrl(locale: string, pagePath: string): string {
  return localizedUrl(canonicalLocale(locale, pagePath), pagePath);
}

/**
 * The path of the requested page without its locale ('/pricing', '/' for the home page), from
 * the x-pathname header the proxy sets.
 */
export async function getRequestPagePath(locale: string): Promise<string> {
  const pathname = (await headers()).get('x-pathname') || '/';
  if (pathname.startsWith(`/${locale}`)) {
    return pathname.substring(`/${locale}`.length) || '/';
  }
  return pathname;
}

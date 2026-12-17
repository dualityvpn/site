import type { Locale } from '@/i18n/locales';

/**
 * The page for companies that want a VPN service of their own (/business): what is code. Its text is the
 * operator's, in the private assets (lib/business/content.ts reads it); this file is free of server imports so
 * that the locale list can be read anywhere, as data/partners.ts is.
 */

/** The languages the page is written in. Under the other locales it answers 404. */
export const BUSINESS_LOCALES = ['en', 'ru'] as const satisfies readonly Locale[];
export type BusinessLocale = (typeof BUSINESS_LOCALES)[number];

/** The subject the page's email button fills in, by which support tells these requests apart. */
export const BUSINESS_MAIL_SUBJECT = 'Business';

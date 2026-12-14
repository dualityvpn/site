import type { Locale } from '@/i18n/locales';

/**
 * The partner page (/partners): what is code. Its text is the operator's, in the private assets
 * (lib/partners/content.ts reads it); this file is free of server imports so that the locale list
 * can be read anywhere, as data/landing-pages.ts is.
 */

/** The partner cabinet (app/[locale]/partner): where the code is issued, and where sign-in returns a partner to. */
export const PARTNER_CABINET_PATH = '/partner';

/** The languages the partner page is written in. Under the other locales it shows the English text. */
export const PARTNER_LOCALES = ['en'] as const satisfies readonly Locale[];
export type PartnerLocale = (typeof PARTNER_LOCALES)[number];

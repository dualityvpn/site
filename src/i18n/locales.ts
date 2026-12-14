export const locales = ['en', 'es', 'pt', 'ru', 'tr', 'id', 'ar', 'fa'] as const;

// Written right to left: the document gets dir="rtl".
export const rtlLocales: readonly string[] = ['ar', 'fa'];

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

/** Open Graph locale (language_TERRITORY) of each site locale: og:locale and og:locale:alternate. */
export const ogLocales: Record<Locale, string> = {
  en: 'en_US',
  es: 'es_ES',
  pt: 'pt_PT',
  ru: 'ru_RU',
  tr: 'tr_TR',
  id: 'id_ID',
  ar: 'ar_AR',
  fa: 'fa_IR',
};

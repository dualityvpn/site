// next-intl's request configuration (`next-intl/config`). It imports the locale list from
// ./locales, never ./routing: ./routing calls createNavigation, whose server side reads this
// file, so an import of ./routing here closes a cycle. This module is asynchronous (it imports
// `duality-config`, an ES module kept external), and a bundler cannot wait for an asynchronous
// module inside a cycle: the modules of the cycle saw each other's exports as undefined and the
// landing pages answered 500 in a production build ("Element type is invalid").
import { getRequestConfig } from 'next-intl/server';
import { defaultLocale, locales, type Locale } from './locales';
import messages from './messages.json';
import { appStringMessages } from '@/lib/i18n/app-strings';

type MessagesShape = Record<Locale, Record<string, unknown>>;

const allMessages = messages as MessagesShape;

const isLocale = (value: string | undefined): value is Locale => locales.some((l) => l === value);

export default getRequestConfig(async ({ requestLocale }) => {
  // The locale of the URL path (set by the proxy), or the default one
  const requested = await requestLocale;
  const locale = isLocale(requested) ? requested : defaultLocale;

  return {
    locale,
    messages: {
      ...allMessages[locale],
      // The "Enter a code" field: its copy is the apps' own (duality-config).
      Code: appStringMessages('Code', locale),
    },
  };
});

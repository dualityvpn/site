import { publicEnv } from './env';

// Addresses and ids of the service come from the environment (./env.ts); a value that is
// not set is `undefined` here and whatever shows it is left out of the page.

/** Canonical origin of the site, no trailing slash: canonical links, hreflang, sitemap, structured data. */
export const SITE_URL = (publicEnv.NEXT_PUBLIC_SITE_URL ?? 'https://dualityvpn.io').replace(/\/+$/, '');

/** Where the source code is published: the open-source sticker in the header links to it. */
export const SOURCE_CODE_URL = 'https://github.com/dualityvpn';

/** How many people use the apps, as the site states it ("18,000+"): the home page and the press page. */
export const USER_COUNT = 50000;

/** The server-country figure the home page headlines (the full list is SERVER_LOCATIONS). */
export const SERVER_COUNTRY_COUNT = 15;

export const SUPPORT_EMAIL = publicEnv.NEXT_PUBLIC_SUPPORT_EMAIL;

/**
 * The API of the DNS leak test service (node repository, cmd/dnsleak), no trailing slash. Unset: the
 * DNS leak test is not built (its page answers 404, the sitemap and the links leave it out).
 */
export const DNS_LEAK_API_URL = publicEnv.NEXT_PUBLIC_DNS_LEAK_API_URL?.replace(/\/+$/, '');

/** Developer of the apps as the stores name it: the account deletion page names it. */
export const APP_DEVELOPER = publicEnv.NEXT_PUBLIC_APP_DEVELOPER;

export const APP_STORE_ID = publicEnv.NEXT_PUBLIC_APP_STORE_ID;
export const ANDROID_PACKAGE = publicEnv.NEXT_PUBLIC_ANDROID_PACKAGE;

// Plain store-listing URLs, for structured data and anything a crawler reads.
// User-facing iOS buttons use NEXT_PUBLIC_IOS_DOWNLOAD_URL (an attribution link) when it is set.
export const STORE_LISTINGS = {
  appStore: APP_STORE_ID ? `https://apps.apple.com/app/id${APP_STORE_ID}` : undefined,
  googlePlay: ANDROID_PACKAGE ? `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}` : undefined,
};

/**
 * The Google Play listing with an install referrer (`utm_source` is the site, `utm_medium` the page kind, and
 * `utm_campaign` what else the install should carry, such as a partner's code, and `utm_content` the placement
 * of a partner's tracked link); undefined without a package.
 */
export function googlePlayLink(medium: string, campaign?: string, content?: string): string | undefined {
  if (!STORE_LISTINGS.googlePlay) return undefined;
  const referrer = new URLSearchParams({ utm_source: new URL(SITE_URL).host, utm_medium: medium });
  if (campaign) referrer.set('utm_campaign', campaign);
  if (content) referrer.set('utm_content', content);
  return `${STORE_LISTINGS.googlePlay}&referrer=${encodeURIComponent(referrer.toString())}`;
}

/** The Telegram bot's deep link with a start parameter (t.me/<bot>?start=<payload>); undefined without the bot. */
export function telegramStartLink(payload: string): string | undefined {
  if (!TELEGRAM_BOT_URL) return undefined;
  const url = new URL(TELEGRAM_BOT_URL);
  url.searchParams.set('start', payload);
  return url.toString();
}

/** The AppsFlyer OneLink template both apps handle (they read its `code` parameter); undefined when not set. */
export const APP_ONELINK_URL = publicEnv.NEXT_PUBLIC_APP_ONELINK_URL;

/**
 * The OneLink with `params` added: on a phone it opens the installed app or its store, and the app reads the
 * parameters from AppsFlyer, on first launch too. `desktop` is where a computer goes instead (`af_web_dp`).
 * Undefined without the template.
 */
export function appOneLink(params: Record<string, string>, desktop: string | undefined): string | undefined {
  if (!APP_ONELINK_URL) return undefined;
  const url = new URL(APP_ONELINK_URL);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  if (desktop) url.searchParams.set('af_web_dp', desktop);
  return url.toString();
}

// The Google Play link carries the page it is on in its install referrer: googlePlayFrom() in
// lib/download/store-links.ts.
export const DOWNLOAD_LINKS = {
  androidApk: publicEnv.NEXT_PUBLIC_ANDROID_APK_URL,
  /** The Windows app (beta): a zip to unpack, no installer. */
  windows: publicEnv.NEXT_PUBLIC_WINDOWS_ZIP_URL,
  iosAppStore: publicEnv.NEXT_PUBLIC_IOS_DOWNLOAD_URL ?? STORE_LISTINGS.appStore,
  sidequest: publicEnv.NEXT_PUBLIC_SIDEQUEST_URL,
};

/** SHA-256 of the Windows zip: the release uploads `<zip>.sha256` next to the zip. */
export const WINDOWS_ZIP_SHA256_URL = DOWNLOAD_LINKS.windows ? `${DOWNLOAD_LINKS.windows}.sha256` : undefined;

// The site's policy pages in their in-app form (no header or footer): what the
// apps, the registration form and the Telegram Mini App link to.
export const LEGAL_PATHS = {
  tos: '/legal/tos',
  privacy: '/legal/privacy',
  bandwidth: '/legal/bandwidth',
} as const;

// Telegram Mini App
export const TELEGRAM_BOT_URL = publicEnv.NEXT_PUBLIC_TELEGRAM_BOT_URL;
/** Telegram Web, which shows a Mini App in an iframe (CSP frame-ancestors). */
export const TELEGRAM_WEB_ORIGIN = 'https://web.telegram.org';
/** Path of the Telegram Mini App inside a locale (`/en/telegram`, ...); TELEGRAM_MINI_APP_URL points here. */
export const MINI_APP_PATH = '/telegram';

export const GTM_ID = publicEnv.NEXT_PUBLIC_GTM_ID;

/** The values that are set, in order: for lists of links where a missing one is simply absent. */
export const defined = <T>(values: Array<T | undefined>): T[] =>
  values.filter((value): value is T => value !== undefined);

/** The service's item in Wikidata, which links the site to its entry in search engines' knowledge graphs. */
export const WIKIDATA_URL = 'https://www.wikidata.org/wiki/Q142545233';

/** The service's own profiles elsewhere, for `sameAs` of the Organization structured data. */
export const ORGANIZATION_SAME_AS: string[] = defined([
  STORE_LISTINGS.appStore,
  STORE_LISTINGS.googlePlay,
  TELEGRAM_BOT_URL,
  SOURCE_CODE_URL,
  WIKIDATA_URL,
]);

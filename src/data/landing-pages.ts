import type { Locale } from '@/i18n/locales';

/**
 * Landing pages: /vpn-for/<platform>, /not-working/<app>, /vpn-for-country/<country>, each with a
 * hub page at /<kind>. One route per kind renders every page of it. This file holds what is code:
 * the pages, their kind, platform and links. The text is the operator's and is not in this
 * repository: content/landing/<kind>/<slug>.<locale>.json, and content/landing/ui.<locale>.json for
 * the hub pages and the headings around the text, put in place by deps/fetch.sh from the
 * private assets (wiki page Landing-Pages) and read by lib/landing/content.ts. A page whose
 * text is not there is not published: without the assets every landing route answers 404.
 *
 * To add a page, add its entry here and its text in every language of LANDING_LOCALES to the
 * assets repository; the build stops on a missing or malformed file of a published page.
 */

export const LANDING_KINDS = ['vpn-for', 'not-working', 'vpn-for-country'] as const;
export type LandingKind = (typeof LANDING_KINDS)[number];

/** The languages the landing pages are written in. Under the other locales they show the English text. */
export const LANDING_LOCALES = ['en', 'es', 'pt', 'ru', 'tr', 'id', 'ar', 'fa'] as const satisfies readonly Locale[];
export type LandingLocale = (typeof LANDING_LOCALES)[number];

/** The store links a platform page shows (lib/download/store-links.ts). */
export type LandingPlatform = 'ios' | 'mac' | 'android' | 'windows';

export type LandingRef = { kind: LandingKind; slug: string };

export type LandingPage = LandingRef & {
  /** Platform pages only: whose download links the page shows. */
  platform?: LandingPlatform;
  /** Other landing pages the page links to, in this order. */
  related: LandingRef[];
  /** Blog posts the page links to (slugs under content/blog), shown when the post exists. */
  blog: string[];
  /**
   * The languages the page is written in, when it is written in fewer than LANDING_LOCALES (a page
   * for one market). English is always one of them. Under the other locales the page shows its
   * English text, and the hubs of those languages do not list it.
   */
  locales?: readonly LandingLocale[];
};

/** A page for the US market: American English and US Spanish. */
const US_MARKET_LOCALES = ['en', 'es'] as const satisfies readonly LandingLocale[];

const vpnFor = (slug: string): LandingRef => ({ kind: 'vpn-for', slug });
const notWorking = (slug: string): LandingRef => ({ kind: 'not-working', slug });
const country = (slug: string): LandingRef => ({ kind: 'vpn-for-country', slug });

/**
 * Only platforms with a download link on the site have a page: there is no Linux or
 * browser-extension app.
 */
export const LANDING_PAGES: LandingPage[] = [
  {
    ...vpnFor('android'),
    platform: 'android',
    related: [vpnFor('iphone'), vpnFor('mac'), notWorking('telegram'), notWorking('youtube')],
    blog: ['how-to-stay-safe-on-public-wifi', 'country-routing-vs-split-tunneling'],
  },
  {
    ...vpnFor('iphone'),
    platform: 'ios',
    related: [vpnFor('android'), vpnFor('mac'), notWorking('whatsapp'), notWorking('instagram')],
    blog: ['how-to-stay-safe-on-public-wifi', 'what-is-a-no-logs-vpn'],
  },
  {
    ...vpnFor('mac'),
    platform: 'mac',
    related: [vpnFor('iphone'), vpnFor('android'), vpnFor('windows'), notWorking('chatgpt'), notWorking('discord')],
    blog: ['what-is-a-no-logs-vpn', 'vpn-vs-proxy-vs-tor'],
  },
  {
    ...vpnFor('windows'),
    platform: 'windows',
    related: [vpnFor('mac'), vpnFor('android'), notWorking('discord'), notWorking('chatgpt')],
    blog: ['duality-vpn-for-windows-beta', 'what-is-a-no-logs-vpn'],
  },

  {
    ...notWorking('telegram'),
    related: [notWorking('whatsapp'), notWorking('discord'), country('russia'), country('iran'), vpnFor('android')],
    blog: ['how-to-change-your-ip-address'],
  },
  {
    ...notWorking('youtube'),
    related: [notWorking('instagram'), country('russia'), country('pakistan'), vpnFor('android')],
    blog: ['how-to-change-your-ip-address'],
  },
  {
    ...notWorking('whatsapp'),
    related: [notWorking('telegram'), notWorking('instagram'), country('iran'), country('pakistan'), vpnFor('iphone')],
    blog: ['how-to-stay-safe-on-public-wifi'],
  },
  {
    ...notWorking('instagram'),
    related: [notWorking('whatsapp'), notWorking('youtube'), country('turkey'), country('iran'), vpnFor('iphone')],
    blog: ['how-to-stay-safe-on-public-wifi'],
  },
  {
    ...notWorking('discord'),
    related: [notWorking('telegram'), notWorking('roblox'), country('turkey'), country('russia'), vpnFor('mac')],
    blog: ['discord-not-working-turkey'],
  },
  {
    ...notWorking('chatgpt'),
    related: [notWorking('claude'), notWorking('discord'), vpnFor('mac'), vpnFor('iphone')],
    blog: ['vpn-vs-proxy-vs-tor'],
  },
  {
    ...notWorking('claude'),
    related: [notWorking('chatgpt'), vpnFor('mac'), vpnFor('iphone')],
    blog: ['vpn-vs-proxy-vs-tor'],
    locales: ['en', 'ru'],
  },
  {
    ...notWorking('pubg-mobile'),
    related: [notWorking('roblox'), country('pakistan'), vpnFor('android')],
    blog: ['how-to-change-your-ip-address'],
  },
  {
    ...notWorking('roblox'),
    related: [notWorking('pubg-mobile'), notWorking('discord'), country('turkey'), vpnFor('iphone')],
    blog: ['how-to-change-your-ip-address'],
  },

  // US bank and payment apps, written for the US market in English and Spanish.
  {
    ...notWorking('bank-of-america'),
    related: [notWorking('chase'), notWorking('wells-fargo'), notWorking('capital-one'), vpnFor('iphone'), vpnFor('android')],
    blog: ['bank-app-blocked-when-vpn-is-on', 'country-routing-vs-split-tunneling'],
    locales: US_MARKET_LOCALES,
  },
  {
    ...notWorking('chase'),
    related: [notWorking('bank-of-america'), notWorking('wells-fargo'), notWorking('capital-one'), vpnFor('iphone'), vpnFor('android')],
    blog: ['bank-app-blocked-when-vpn-is-on', 'country-routing-vs-split-tunneling'],
    locales: US_MARKET_LOCALES,
  },
  {
    ...notWorking('wells-fargo'),
    related: [notWorking('bank-of-america'), notWorking('chase'), notWorking('capital-one'), vpnFor('iphone'), vpnFor('android')],
    blog: ['bank-app-blocked-when-vpn-is-on', 'country-routing-vs-split-tunneling'],
    locales: US_MARKET_LOCALES,
  },
  {
    ...notWorking('capital-one'),
    related: [notWorking('bank-of-america'), notWorking('chase'), notWorking('wells-fargo'), vpnFor('iphone'), vpnFor('android')],
    blog: ['bank-app-blocked-when-vpn-is-on', 'country-routing-vs-split-tunneling'],
    locales: US_MARKET_LOCALES,
  },
  {
    ...notWorking('venmo'),
    related: [notWorking('cash-app'), notWorking('paypal'), notWorking('bank-of-america'), vpnFor('iphone'), vpnFor('android')],
    blog: ['bank-app-blocked-when-vpn-is-on', 'country-routing-vs-split-tunneling'],
    locales: US_MARKET_LOCALES,
  },
  {
    ...notWorking('cash-app'),
    related: [notWorking('venmo'), notWorking('paypal'), notWorking('chase'), vpnFor('iphone'), vpnFor('android')],
    blog: ['bank-app-blocked-when-vpn-is-on', 'country-routing-vs-split-tunneling'],
    locales: US_MARKET_LOCALES,
  },
  {
    ...notWorking('paypal'),
    related: [notWorking('venmo'), notWorking('cash-app'), notWorking('wells-fargo'), vpnFor('iphone'), vpnFor('android')],
    blog: ['bank-app-blocked-when-vpn-is-on', 'country-routing-vs-split-tunneling'],
    locales: US_MARKET_LOCALES,
  },

  {
    ...country('russia'),
    related: [notWorking('telegram'), notWorking('youtube'), notWorking('whatsapp'), notWorking('discord')],
    blog: ['bank-app-blocked-when-vpn-is-on', 'what-is-a-no-logs-vpn'],
  },
  {
    ...country('kazakhstan'),
    related: [notWorking('telegram'), notWorking('whatsapp'), notWorking('youtube')],
    blog: ['how-to-stay-safe-on-public-wifi'],
  },
  {
    ...country('turkey'),
    related: [notWorking('discord'), notWorking('roblox'), notWorking('instagram')],
    blog: ['discord-not-working-turkey', 'how-to-stay-safe-on-public-wifi'],
  },
  {
    ...country('iran'),
    related: [notWorking('telegram'), notWorking('whatsapp'), notWorking('instagram'), notWorking('youtube')],
    blog: ['what-is-a-no-logs-vpn'],
  },
  {
    ...country('pakistan'),
    related: [notWorking('youtube'), notWorking('whatsapp'), notWorking('pubg-mobile')],
    blog: ['how-to-stay-safe-on-public-wifi'],
  },
  {
    ...country('myanmar'),
    related: [notWorking('whatsapp'), notWorking('telegram'), notWorking('youtube'), notWorking('instagram')],
    blog: ['what-is-a-no-logs-vpn'],
  },
];

/** The languages a page is written in. */
export function landingPageLocales({ kind, slug }: LandingRef): readonly LandingLocale[] {
  return LANDING_PAGES.find((page) => page.kind === kind && page.slug === slug)?.locales ?? LANDING_LOCALES;
}

/** The page's path inside a locale: /vpn-for/android. */
export const landingPath = ({ kind, slug }: LandingRef): string => `/${kind}/${slug}`;

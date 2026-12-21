import { DOWNLOAD_LINKS, TELEGRAM_BOT_URL, googlePlayLink } from '@/lib/config/config';
import type { LandingKind, LandingPlatform } from '@/data/landing-pages';
import type { Platform } from '@/lib/utils/devices';

export type StoreLink = {
  href: string;
  /** Key under the `Download` messages. */
  label: string;
  /** The platforms the link installs the app on; none for the Telegram bot. */
  platforms: readonly LandingPlatform[];
};

/**
 * The page a download link sits on: the home page, the download page, the account page, or a landing page
 * (`<kind>-<slug>`). Google Play's install referrer carries it as `utm_campaign`, so the Play
 * Console tells which page an install came from.
 */
export type DownloadPlacement = 'home' | 'download' | 'account' | `${LandingKind}-${string}`;

/** The Google Play listing with the install referrer of a placement; undefined without a package. */
export const googlePlayFrom = (placement: DownloadPlacement): string | undefined =>
  googlePlayLink('website', placement);

/**
 * Every place the app is downloaded from, in the order the pages list them, for a link on
 * `placement`; a link whose address is not configured is left out.
 */
export function storeLinks(placement: DownloadPlacement): StoreLink[] {
  const all: Array<Omit<StoreLink, 'href'> & { href: string | undefined }> = [
    { href: DOWNLOAD_LINKS.iosAppStore, label: 'Smart.macAppStore', platforms: ['ios', 'mac'] },
    { href: googlePlayFrom(placement), label: 'Smart.googlePlay', platforms: ['android'] },
    { href: DOWNLOAD_LINKS.androidApk, label: 'Smart.android', platforms: ['android'] },
    { href: DOWNLOAD_LINKS.windows, label: 'Smart.windowsBeta', platforms: ['windows'] },
    { href: DOWNLOAD_LINKS.sidequest, label: 'Smart.sidequest', platforms: [] },
    { href: TELEGRAM_BOT_URL, label: 'Smart.telegram', platforms: [] },
  ];
  return all.filter((link): link is StoreLink => link.href !== undefined);
}

/** The links that install the app on a platform. */
export const storeLinksFor = (platform: LandingPlatform, placement: DownloadPlacement): StoreLink[] =>
  storeLinks(placement).filter((link) => link.platforms.includes(platform));

/**
 * Parameter of the messages that list the platforms (an ICU `select`): they name Windows only
 * when its download is configured.
 */
export const PLATFORM_LIST_PARAMS = { windows: DOWNLOAD_LINKS.windows ? 'yes' : 'no' } as const;

/** A platform of the download page: its links, the first one being the one its visitors are offered. */
export type PlatformDownload = {
  platform: LandingPlatform;
  /** Key under the `Download` messages: the platform's name on its tile. */
  name: string;
  links: PlatformLink[];
};

export type PlatformLink = {
  href: string;
  /** Key under the `Download` messages: the big button of a visitor on the platform. */
  label: string;
  /** Key under the `Download` messages: the short label on the platform's tile. */
  short: string;
};

/** The platforms in the order the download page shows them, and the labels of their links per store link. */
const PLATFORM_TILES: { platform: LandingPlatform; name: string; labels: Record<string, Omit<PlatformLink, 'href'>> }[] = [
  {
    platform: 'ios',
    name: 'Tiles.ios',
    labels: { 'Smart.macAppStore': { label: 'Smart.ios', short: 'Tiles.appStore' } },
  },
  {
    platform: 'android',
    name: 'Tiles.android',
    labels: {
      'Smart.googlePlay': { label: 'Smart.googlePlay', short: 'Tiles.googlePlay' },
      'Smart.android': { label: 'Smart.android', short: 'Tiles.apk' },
    },
  },
  {
    platform: 'mac',
    name: 'Tiles.mac',
    labels: { 'Smart.macAppStore': { label: 'Smart.macAppStore', short: 'Tiles.macAppStore' } },
  },
  {
    platform: 'windows',
    name: 'Tiles.windows',
    labels: { 'Smart.windowsBeta': { label: 'Smart.windows', short: 'Tiles.windowsZip' } },
  },
];

/**
 * The platforms the app installs on, each with its configured links (a store first, then a
 * direct download); a platform without a configured link is left out.
 */
export function platformDownloads(placement: DownloadPlacement): PlatformDownload[] {
  return PLATFORM_TILES.map(({ platform, name, labels }) => ({
    platform,
    name,
    links: storeLinksFor(platform, placement).flatMap((link) =>
      labels[link.label] ? [{ href: link.href, ...labels[link.label] }] : [],
    ),
  })).filter((download) => download.links.length > 0);
}

/** The download page's platform of a platform the browser reports; none for any other system. */
export const DOWNLOAD_PLATFORM_OF: Record<Platform, LandingPlatform | undefined> = {
  ios: 'ios',
  android: 'android',
  macOs: 'mac',
  windows: 'windows',
  other: undefined,
};

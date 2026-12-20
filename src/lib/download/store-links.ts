import { DOWNLOAD_LINKS, TELEGRAM_BOT_URL, googlePlayLink } from '@/lib/config/config';
import type { LandingKind, LandingPlatform } from '@/data/landing-pages';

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

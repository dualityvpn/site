import { DOWNLOAD_LINKS, TELEGRAM_BOT_URL } from '@/lib/config/config';
import type { LandingPlatform } from '@/data/landing-pages';

export type StoreLink = {
  href: string;
  /** Key under the `Download` messages. */
  label: string;
  /** The platforms the link installs the app on; none for the Telegram bot. */
  platforms: readonly LandingPlatform[];
};

/** Every place the app is downloaded from, in the order the pages list them; a link whose address is not configured is left out. */
const ALL_LINKS: Array<Omit<StoreLink, 'href'> & { href: string | undefined }> = [
  { href: DOWNLOAD_LINKS.iosAppStore, label: 'Smart.macAppStore', platforms: ['ios', 'mac'] },
  { href: DOWNLOAD_LINKS.googlePlay, label: 'Smart.googlePlay', platforms: ['android'] },
  { href: DOWNLOAD_LINKS.androidApk, label: 'Smart.android', platforms: ['android'] },
  { href: DOWNLOAD_LINKS.windows, label: 'Smart.windowsBeta', platforms: ['windows'] },
  { href: DOWNLOAD_LINKS.sidequest, label: 'Smart.sidequest', platforms: [] },
  { href: TELEGRAM_BOT_URL, label: 'Smart.telegram', platforms: [] },
];

export const STORE_LINKS: StoreLink[] = ALL_LINKS.filter((link): link is StoreLink => link.href !== undefined);

/** The links that install the app on a platform. */
export const storeLinksFor = (platform: LandingPlatform): StoreLink[] =>
  STORE_LINKS.filter((link) => link.platforms.includes(platform));

/**
 * Parameter of the messages that list the platforms (an ICU `select`): they name Windows only
 * when its download is configured.
 */
export const PLATFORM_LIST_PARAMS = { windows: DOWNLOAD_LINKS.windows ? 'yes' : 'no' } as const;

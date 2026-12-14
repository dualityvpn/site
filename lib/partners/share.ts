// A partner's share link, /r/<CODE>, and a tracked link of one placement, /r/<CODE>/<slug>: the
// partner's code and the ways to install the app with it.
// The page never asks the backend whether the code exists, so it tells nobody which do: any code of
// the right form is shown, anything else gets the plain download page. The partner's display name is
// the one lookup (lib/partners/public.ts), and it answers the same for an unknown code as for a
// partner without a name.
import { z } from 'zod';
import {
  appOneLink,
  DOWNLOAD_LINKS,
  googlePlayLink,
  SITE_URL,
  STORE_LISTINGS,
  telegramStartLink,
} from '@/lib/config/config';

/** The form of every promo and referral code the backend makes, and what a Telegram start parameter allows. */
const shareCodeSchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]{3,50}$/)
  .transform((code) => code.toUpperCase());

/** The code of a share link in capitals, as the partner got it; undefined when it is not of a code's form. */
export function shareCode(raw: string): string | undefined {
  const parsed = shareCodeSchema.safeParse(raw);
  return parsed.success ? parsed.data : undefined;
}

/** The slug of a tracked link, as user-api makes it: 5 symbols of a lower-case alphabet without look-alikes. */
const shareSlugSchema = z
  .string()
  .regex(/^[A-Za-z0-9]{3,12}$/)
  .transform((slug) => slug.toLowerCase());

/** The slug of a tracked link in lower case; undefined when it is not of a slug's form. */
export function shareSlug(raw: string): string | undefined {
  const parsed = shareSlugSchema.safeParse(raw);
  return parsed.success ? parsed.data : undefined;
}

/** What a follower's page is for: the partner's code and, on a tracked link, the placement's slug. */
export type ShareTarget = { code: string; slug?: string };

/**
 * The customer bot's start parameter: the code, or `<CODE>-<slug>` on a tracked link. The bot enters the code
 * either way and counts the entry for the link (user-api's docs/PARTNERS.md, "Tracked links").
 */
export const telegramStartParam = ({ code, slug }: ShareTarget): string => (slug ? `${code}-${slug}` : code);

/**
 * The OneLink parameters of a partner's page. `code` is what the apps read and apply for the account at
 * sign-in (POST /v1/referral/apply, the same entry as "Enter a code"); `pid` and `c` are AppsFlyer's media
 * source and campaign, so installs from partners show by code in AppsFlyer; the utm_* name the same for any
 * tool that reads them. A tracked link adds its slug as `af_sub1` and `utm_content`.
 */
const oneLinkParams = ({ code, slug }: ShareTarget): Record<string, string> => ({
  pid: 'partner',
  c: code,
  code,
  ...(slug ? { af_sub1: slug } : {}),
  utm_source: new URL(SITE_URL).host,
  utm_medium: 'partner',
  utm_campaign: code,
  ...(slug ? { utm_content: slug } : {}),
});

export type ShareLinks = {
  /** The App Store: the OneLink with the code, else the App Store link of the site. */
  appStore: string | undefined;
  /**
   * Google Play: the OneLink with the code, else the listing with the code in the install referrer
   * (utm_medium=partner, utm_campaign=<CODE>, utm_content=<slug>), which the apps do not read.
   */
  googlePlay: string | undefined;
  /** The customer bot, which enters the code for the follower's account (t.me/<bot>?start=<param>). */
  telegram: string | undefined;
  /** The store buttons carry the code into the apps (the OneLink is configured). */
  appsApplyCode: boolean;
};

/**
 * The links of the page. With the OneLink both store buttons are the same OneLink, which sends a phone to its
 * own store (or opens the installed app); each button keeps its own store for a computer (`af_web_dp`).
 */
export function shareLinks(target: ShareTarget): ShareLinks {
  const params = oneLinkParams(target);
  const appStore = appOneLink(params, STORE_LISTINGS.appStore);
  const googlePlay = appOneLink(params, STORE_LISTINGS.googlePlay);
  return {
    appStore: appStore ?? DOWNLOAD_LINKS.iosAppStore,
    googlePlay: googlePlay ?? googlePlayLink('partner', target.code, target.slug),
    telegram: telegramStartLink(telegramStartParam(target)),
    appsApplyCode: appStore !== undefined,
  };
}

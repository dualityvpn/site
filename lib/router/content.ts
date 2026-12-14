// The text of /router, how to put Duality VPN on an OpenWrt router: content/router/router.<locale>.json,
// put in place by scripts/fetch.sh from the private assets (wiki page Router-Guide). The page is
// shown once the English file is there, and then every locale of the site must have its file. No
// stand-in: without the files the page answers 404. The commands the text refers to are code
// (ROUTER_COMMANDS): the installer is public/router.sh. So are the addresses of its links
// (ROUTER_LINKS), from the configuration.
//
// Server only, like the partner page.
import { z } from 'zod';
import type { Locale } from '@/i18n/locales';
import { hasContent } from '@/lib/content/files';
import { readContentJson } from '@/lib/content/json';
import { SITE_URL, TELEGRAM_BOT_URL } from '@/lib/config/config';
import { faqEntrySchema, text } from '@/lib/landing/content';

/** The commands a reader copies into the router's console, by the name the text gives them. */
export const ROUTER_COMMANDS = {
  install: `wget -qO /tmp/duality.sh ${SITE_URL}/router.sh && sh /tmp/duality.sh`,
  update: 'duality-router update',
  status: 'duality-router status',
  remove: 'duality-router remove',
} as const;

const commandName = z.enum(Object.keys(ROUTER_COMMANDS) as [keyof typeof ROUTER_COMMANDS]);

/** Where a step's button leads, by the name the text gives it; unset in the configuration, no button. */
export const ROUTER_LINKS = {
  telegramBot: TELEGRAM_BOT_URL,
} as const satisfies Record<string, string | undefined>;

const linkName = z.enum(Object.keys(ROUTER_LINKS) as [keyof typeof ROUTER_LINKS]);

const routerContentSchema = z.object({
  metaTitle: text,
  metaDescription: text,
  h1: text,
  lead: z.array(text).min(1),
  /** What the router needs before the steps. */
  requirements: z.object({ heading: text, items: z.array(text).min(1) }),
  /**
   * The steps in order; a step with `command` shows that command with a copy button, a step with
   * `link` a button with its label that opens that address (ROUTER_LINKS) in a new tab.
   */
  steps: z.object({
    heading: text,
    items: z
      .array(
        z.object({
          title: text,
          text,
          command: commandName.optional(),
          link: z.object({ to: linkName, label: text }).optional(),
        }),
      )
      .min(1),
  }),
  /** The commands for later: refresh the servers now, see the state, take it off the router. */
  manage: z.object({ heading: text, items: z.array(z.object({ text, command: commandName })).min(1) }),
  faqHeading: text,
  faq: z.array(faqEntrySchema).min(1),
  /** The label of the copy button's field, for screen readers. */
  commandLabel: text,
});

export type RouterContent = z.infer<typeof routerContentSchema>;

const contentFile = (locale: Locale) => `router/router.${locale}.json`;

/** Whether /router is shown: its English text is in place (then a locale without its file stops the build). */
export function isRouterGuidePublished(): boolean {
  return hasContent(contentFile('en'));
}

export async function getRouterContent(locale: Locale): Promise<RouterContent> {
  return readContentJson(routerContentSchema, contentFile(locale));
}

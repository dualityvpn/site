// The partner's creative kit in the cabinet: ready-to-paste texts (video scripts, a description, a pinned
// comment, a Telegram post) and the site's pictures to download. The text is the operator's, in the private
// assets (content/partners/kit.<locale>.json, the key site_partners), never in this repository; without the
// file the cabinet shows no kit. The texts write {code} and {link}, which the cabinet fills with the
// partner's own, and the catalogue's figures as tokens ({{partners.codeBonusGb}}), filled here.
//
// The program's rules are checked when the file is read, so a text against them stops the build: every
// text is labelled as an ad, and none promises getting past blocks, censorship or country restrictions.
//
// Server only.
import { z } from 'zod';
import { PARTNER_LOCALES, type PartnerLocale } from '@/data/partners';
import { hasContent } from '@/lib/content/files';
import { readContentJson } from '@/lib/content/json';
import { text } from '@/lib/landing/content';

/** What labels a text as sponsored: a spoken "sponsored" in a script, #ad on a post. */
const AD_LABEL = /#ad\b|\bsponsored\b/i;

/** Wording the program forbids in what a partner posts (the rules on /partners). */
const FORBIDDEN =
  /\b(bypass\w*|unblock\w*|circumvent\w*|censorship|get(?:s|ting)? (?:past|around)|blocked (?:sites|apps|content)|geo-?(?:restrict\w*|block\w*)|access (?:any|blocked|restricted))\b/i;

/** A picture of the site's own artwork, by its public path. */
const pictureSchema = z.object({
  title: text,
  file: z.string().regex(/^\/assets\/images\/[\w/.-]+\.(png|jpe?g|webp)$/),
  size: text,
});

const kitTextSchema = z
  .object({
    /** Stable id of the text, for the cabinet and its tests. */
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: text,
    text,
  })
  .refine((entry) => AD_LABEL.test(entry.text), { message: 'a kit text is labelled as an ad (#ad or "sponsored")' })
  .refine((entry) => !FORBIDDEN.test(entry.text), { message: 'a kit text promises getting past restrictions' })
  .refine((entry) => entry.text.includes('{code}'), { message: 'a kit text names the code ({code})' });

const kitSchema = z.object({
  heading: text,
  intro: text,
  /** The rules that matter for a post, repeated next to the texts. */
  rules: z.array(text).min(1),
  texts: z.array(kitTextSchema).min(1),
  banners: z.object({ heading: text, note: text, items: z.array(pictureSchema) }),
});

export type PartnerKit = z.infer<typeof kitSchema>;

const kitFile = (locale: PartnerLocale) => `partners/kit.${locale}.json`;

/** The kit in the cabinet's language, or undefined when the assets have none. */
export function getPartnerKit(locale: PartnerLocale = PARTNER_LOCALES[0]): PartnerKit | undefined {
  return hasContent(kitFile(locale)) ? readContentJson(kitSchema, kitFile(locale)) : undefined;
}

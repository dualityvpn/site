// The text of /creators, the media kit for channels that want a paid integration (a fixed fee per
// video) rather than the partner program's share of sales: content/creators/creators.en.json, put
// in place by scripts/fetch.sh from the private assets (wiki page Media-Kit). English
// only, no stand-in: without the file the page answers 404 and /partners shows no link to it.
//
// Server only, like the partner page.
import { z } from 'zod';
import { hasContent } from '@/lib/content/files';
import { readContentJson } from '@/lib/content/json';
import { faqEntrySchema, text } from '@/lib/landing/content';

const titledText = z.object({ title: text, text });

const creatorsContentSchema = z.object({
  metaTitle: text,
  metaDescription: text,
  h1: text,
  lead: z.array(text).min(1),
  /** Where a channel writes to us: the label of the button and the Telegram address. */
  contact: z.object({ label: text, url: z.url({ protocol: /^https$/, hostname: /^t\.me$/ }) }),
  /** The panel of the hero: a booking drawn as three videos, each with its own link, joining into one page. */
  series: z.object({ title: text, items: z.array(titledText).length(3), destination: text, caption: text }),
  about: z.object({ heading: text, paragraphs: z.array(text).min(1) }),
  offer: z.object({ heading: text, items: z.array(titledText).min(1) }),
  ask: z.object({ heading: text, intro: text, items: z.array(text).min(1) }),
  /** How a booking goes, in order. */
  steps: z.object({ heading: text, items: z.array(titledText).min(1) }),
  faqHeading: text,
  faq: z.array(faqEntrySchema).min(1),
  closing: z.object({ title: text, text }),
  /** The text of the link to this page on /partners. */
  fromPartners: text,
});

export type CreatorsContent = z.infer<typeof creatorsContentSchema>;

const CONTENT_FILE = 'creators/creators.en.json';

/** The page's language: it is written in English only, and reads English under every locale. */
export const CREATORS_TEXT_LOCALE = 'en';

/** Whether /creators is shown: its text is in place. */
export function isCreatorsPublished(): boolean {
  return hasContent(CONTENT_FILE);
}

export async function getCreatorsContent(): Promise<CreatorsContent> {
  return readContentJson(creatorsContentSchema, CONTENT_FILE);
}

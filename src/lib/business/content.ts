// The text of /business, for companies that want a VPN service under their own name on our open
// code: content/business/business.<locale>.json, put in place by deps/fetch.sh from the private
// assets. The page is shown once the English file is there, and then every locale of
// BUSINESS_LOCALES must have its file; under the other locales it answers 404. No stand-in: without
// the files the page answers 404. The addresses are code: the repositories under SOURCE_CODE_URL,
// the email address from the configuration, its subject BUSINESS_MAIL_SUBJECT.
//
// Server only, like the router guide.
import { z } from 'zod';
import { BUSINESS_LOCALES, type BusinessLocale } from '@/data/business';
import { hasContent } from '@/lib/content/files';
import { readContentJson } from '@/lib/content/json';
import { faqEntrySchema, text } from '@/lib/landing/content';

const titledText = z.object({ title: text, text });

const businessContentSchema = z.object({
  metaTitle: text,
  metaDescription: text,
  h1: text,
  lead: z.array(text).min(1),
  /** The panel of the hero: the published repositories, each by its name under SOURCE_CODE_URL. */
  code: z.object({
    title: text,
    items: z.array(z.object({ title: z.string().regex(/^[a-z0-9-]+$/), text, licence: text })).min(1),
    /** The text of the link to SOURCE_CODE_URL. */
    link: text,
  }),
  /** What we set up for a client. */
  launch: z.object({ heading: text, intro: text, items: z.array(titledText).min(1) }),
  /** The know-how package. */
  knowHow: z.object({ heading: text, intro: text, items: z.array(titledText).min(1) }),
  licence: z.object({ heading: text, paragraphs: z.array(text).min(1) }),
  /** The guides for doing it without us, each a `[text](/path)` link with a line on it. */
  guides: z.object({ heading: text, items: z.array(text).min(1) }),
  /** What a request should say. */
  ask: z.object({ heading: text, intro: text, items: z.array(text).min(1) }),
  /** The labels of the email button and of the link to the contact form. */
  contact: z.object({ mail: text, form: text }),
  faqHeading: text,
  faq: z.array(faqEntrySchema).min(1),
  closing: z.object({ title: text, text }),
});

export type BusinessContent = z.infer<typeof businessContentSchema>;

const contentFile = (locale: BusinessLocale) => `business/business.${locale}.json`;

/** The locale's language when the page is written in it. */
export function businessLocale(locale: string): BusinessLocale | undefined {
  return BUSINESS_LOCALES.find((l) => l === locale);
}

/** Whether /business is shown: its English text is in place (then a locale without its file stops the build). */
export function isBusinessPublished(): boolean {
  return hasContent(contentFile('en'));
}

export async function getBusinessContent(locale: BusinessLocale): Promise<BusinessContent> {
  return readContentJson(businessContentSchema, contentFile(locale));
}

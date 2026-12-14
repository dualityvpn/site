// The text of /partners, the partner program for bloggers: one JSON file per language,
// content/partners/partners.<locale>.json, put in place by scripts/fetch.sh from the private assets
// (wiki page Partner-Page). There are no stand-ins.
//
// The file also holds the resellers' part (`resellers`), whose terms (wholesale discount, smallest
// batch, the contact address) are still open: placeholders in capitals such as
// {{RESELLER_DISCOUNT}}. The page does not show that part, so it is neither read nor checked here.
// The page is published when every language's file is there and the part it shows holds no such
// placeholder, so an assets tag with a term still open builds a site without the page instead of
// stopping the build or showing a placeholder. The program terms (/partners/terms, a site document)
// follow the same rule on their own: /partners does not wait for them.
//
// Server only, like the landing pages.
import { z } from 'zod';
import { PARTNER_LOCALES, type PartnerLocale } from '@/data/partners';
import { hasContent, readContent } from '@/lib/content/files';
import { parseContentJson } from '@/lib/content/json';
import { siteDocumentFile } from '@/lib/documents/getDocument';
import { faqEntrySchema, text } from '@/lib/landing/content';
import { getPricingCatalog } from '@/lib/pricing/catalog';

/** A term of the program the operator has not filled in yet. The price and plan tokens are lower case. */
const OPEN_TERM = /\{\{[A-Z][A-Z0-9_]*\}\}/;

const partnersContentSchema = z.object({
  metaTitle: text,
  metaDescription: text,
  h1: text,
  lead: z.array(text).min(1),
  /** The three steps of "How it works": get the code, share it, get paid. */
  steps: z.object({ heading: text, items: z.array(z.object({ title: text, text })).length(3) }),
  earnings: z.object({ heading: text, items: z.array(text).min(1) }),
  /** The earnings estimate: its heading and what it assumes. */
  calculator: z.object({ heading: text, text }),
  rules: z.object({ heading: text, intro: text, items: z.array(text).min(1) }),
  /**
   * What a partner gets (the code's page, tracked links, the creative kit, payouts), shown next to the
   * cabinet preview. Optional: an assets tag without it shows the preview alone.
   */
  whatYouGet: z.object({ heading: text, items: z.array(z.object({ title: text, text })).min(1) }).optional(),
  faqHeading: text,
  faq: z.array(faqEntrySchema).min(1),
});

export type PartnersContent = z.infer<typeof partnersContentSchema>;

const contentFile = (locale: PartnerLocale) => `partners/partners.${locale}.json`;

/** The part of the file the page shows: everything but the resellers' part. */
function shownPart(locale: PartnerLocale): string {
  const file = z.record(z.string(), z.unknown()).parse(JSON.parse(readContent(contentFile(locale))));
  return JSON.stringify(file, (key, value: unknown) => (key === 'resellers' ? undefined : value));
}

/** The language a locale reads the partner page in: its own, or English. */
export function partnersTextLocale(locale: string): PartnerLocale {
  return PARTNER_LOCALES.find((l) => l === locale) ?? 'en';
}

/**
 * Whether /partners/terms is shown: the partner program terms (content/documents/partner-terms.json,
 * a site document in English) are there with every term filled in.
 */
export function isPartnerTermsPublished(): boolean {
  const file = siteDocumentFile('partner-terms');
  return hasContent(file) && !OPEN_TERM.test(readContent(file));
}

/**
 * Whether /partners is shown: the catalogue has the program's terms (the page states them), and the text
 * is there in every language with every term it shows filled in.
 */
export function isPartnersPublished(): boolean {
  if (getPricingCatalog().partnerTerms === undefined) return false;
  return PARTNER_LOCALES.every((locale) => hasContent(contentFile(locale)) && !OPEN_TERM.test(shownPart(locale)));
}

export async function getPartnersContent(locale: PartnerLocale): Promise<PartnersContent> {
  return parseContentJson(partnersContentSchema, shownPart(locale), contentFile(locale));
}

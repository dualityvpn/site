// The text of the landing pages (data/landing-pages.ts): one JSON file per page and language,
// content/landing/<kind>/<slug>.<locale>.json, plus content/landing/ui.<locale>.json for the hub
// pages and the headings and labels around the text. The texts are the operator's and are not in
// this repository: deps/fetch.sh puts them in place from the private assets, and there are no
// stand-ins. A page is published when its English file is there; without the assets (a public
// clone) no page is, and the routes, the hubs, the sitemap and the footer leave them out, the way
// the blog is empty there.
//
// Server only: the text is not sent to the browser with the messages of every page. Each file is
// checked against its schema when it is read, so a malformed or missing file of a published page
// stops the build on the page that uses it.
import { z } from 'zod';
import {
  LANDING_KINDS,
  LANDING_LOCALES,
  LANDING_PAGES,
  type LandingKind,
  type LandingLocale,
  type LandingPage,
  type LandingRef,
  landingPageLocales,
  landingPath,
} from '@/data/landing-pages';
import { hasContent } from '@/lib/content/files';
import { readContentJson } from '@/lib/content/json';

/** A text of the operator's content: not blank. */
export const text = z.string().trim().min(1);

export const blockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('p'), text }),
  z.object({ type: z.literal('h3'), text }),
  z.object({ type: z.literal('ul'), items: z.array(text).min(1) }),
  z.object({ type: z.literal('ol'), items: z.array(text).min(1) }),
]);

/** A titled part of an operator's text: an h2 and its blocks. */
const sectionSchema = z.object({ heading: text, blocks: z.array(blockSchema).min(1) });

export const faqEntrySchema = z.object({ question: text, answer: text });

const landingContentSchema = z.object({
  /** Short link text: hub cards, related links, the last breadcrumb. */
  navLabel: text,
  /** One sentence on the hub page card. */
  summary: text,
  metaTitle: text,
  metaDescription: text,
  h1: text,
  lead: z.array(text).min(1),
  sections: z.array(sectionSchema).min(1),
  faq: z.array(faqEntrySchema).min(1),
  /** The day the text last changed in substance (YYYY-MM-DD): the page's lastmod in the sitemap. */
  updated: z.iso.date().optional(),
});

const hubSchema = z.object({
  navLabel: text,
  metaTitle: text,
  metaDescription: text,
  h1: text,
  /** A direct answer under the heading, above the intro. */
  answer: sectionSchema.optional(),
  intro: text,
});

const featuredSchema = z.object({ kind: z.enum(LANDING_KINDS), slug: text, label: text });

const landingUiSchema = z.object({
  home: text,
  hubs: z.object({
    'vpn-for': hubSchema,
    'not-working': hubSchema,
    'vpn-for-country': hubSchema,
  } satisfies Record<LandingKind, typeof hubSchema>),
  downloadHeading: text,
  faqHeading: text,
  relatedHeading: text,
  blogHeading: text,
  nextHeading: text,
  links: z.object({ download: text, pricing: text, servers: text, home: text }),
  /** The one landing page the footer and the end of every landing page in this language link to. */
  featured: featuredSchema.optional(),
});

export type LandingBlock = z.infer<typeof blockSchema>;
export type LandingSection = z.infer<typeof sectionSchema>;
export type LandingFaqEntry = z.infer<typeof faqEntrySchema>;
export type LandingContent = z.infer<typeof landingContentSchema>;
export type LandingUi = z.infer<typeof landingUiSchema>;
/** A link to a landing page: its path inside the locale and the link text. */
export type LandingLink = { path: string; label: string };

/** The language a locale reads the landing pages (or one page) in: its own, or English. */
export function landingTextLocale(locale: string, ref?: LandingRef): LandingLocale {
  return (ref ? landingPageLocales(ref) : LANDING_LOCALES).find((l) => l === locale) ?? 'en';
}

/** content/landing/<relative>, parsed, with the catalogue's figures in place of the price and plan tokens. */
function readLandingFile<T>(schema: z.ZodType<T>, relative: string): T {
  return readContentJson(schema, `landing/${relative}`);
}

const contentFile = ({ kind, slug }: LandingRef, locale: LandingLocale) => `${kind}/${slug}.${locale}.json`;

/** Whether the page's text is in content/landing (its English file decides). */
export function isLandingPublished(ref: LandingRef): boolean {
  return hasContent(`landing/${contentFile(ref, 'en')}`);
}

/** The pages with their text in place, in the order of data/landing-pages.ts; all kinds without `kind`. */
export function publishedLandingPages(kind?: LandingKind): LandingPage[] {
  return LANDING_PAGES.filter((page) => (!kind || page.kind === kind) && isLandingPublished(page));
}

/** The published page at /<kind>/<slug>. */
export function getPublishedLandingPage(kind: LandingKind, slug: string): LandingPage | undefined {
  return publishedLandingPages(kind).find((page) => page.slug === slug);
}

/** The kinds whose hub has at least one page: the hubs that are shown and linked. */
export function publishedLandingKinds(): LandingKind[] {
  return LANDING_KINDS.filter((kind) => publishedLandingPages(kind).length > 0);
}

/** The day the page's text in that language last changed, when the file states it. */
export function landingUpdated(ref: LandingRef, locale: LandingLocale): string | undefined {
  return readLandingFile(landingContentSchema, contentFile(ref, locale)).updated;
}

export async function getLandingContent(ref: LandingRef, locale: LandingLocale): Promise<LandingContent> {
  return readLandingFile(landingContentSchema, contentFile(ref, locale));
}

export async function getLandingUi(locale: LandingLocale): Promise<LandingUi> {
  return readLandingFile(landingUiSchema, `ui.${locale}.json`);
}

/** The page `ui` features, when it is published and written in the language of `ui`. */
export function featuredLink(ui: LandingUi, locale: LandingLocale): LandingLink | undefined {
  const { featured } = ui;
  if (!featured || !isLandingPublished(featured) || !landingPageLocales(featured).includes(locale)) return undefined;
  return { path: landingPath(featured), label: featured.label };
}

/** The page the landing texts of a locale feature (featuredLink); none without the private assets. */
export function featuredLanding(locale: string): LandingLink | undefined {
  const textLocale = landingTextLocale(locale);
  const file = `ui.${textLocale}.json`;
  if (!hasContent(`landing/${file}`)) return undefined;
  return featuredLink(readLandingFile(landingUiSchema, file), textLocale);
}

// The text of /servers, the one page about the server locations: content/servers/servers.<locale>.json,
// put in place by deps/fetch.sh from the private assets. Which countries have servers is code
// (data/server-locations.ts); the text says, for each of them, who it is closest to and what an address
// there is useful for, and every country of SERVER_LOCATIONS must have its entry. Without the files (a
// public clone, or assets older than the text) the page shows the list of countries alone, from the
// messages; once the English file is there, every locale of the site must have its file.
//
// Server only, like the router guide.
import { z } from 'zod';
import type { Locale } from '@/i18n/locales';
import { SERVER_LOCATIONS } from '@/data/server-locations';
import { hasContent } from '@/lib/content/files';
import { readContentJson } from '@/lib/content/json';
import { blockSchema, faqEntrySchema, text } from '@/lib/landing/content';

const countrySchema = z.object({
  /** Who the location is the shortest route for: a few words for the table. */
  closestFor: text,
  /** What an address in that country is useful for: one or two sentences. */
  useFor: text,
});

const serversContentSchema = z.object({
  metaTitle: text,
  metaDescription: text,
  h1: text,
  lead: z.array(text).min(1),
  /** One entry per country of SERVER_LOCATIONS, by its slug; the row's anchor is the slug. */
  countries: z
    .record(z.string(), countrySchema)
    .refine((countries) => SERVER_LOCATIONS.every(({ slug }) => slug in countries), {
      message: `an entry for each of ${SERVER_LOCATIONS.map(({ slug }) => slug).join(', ')}`,
    }),
  sections: z.array(z.object({ heading: text, blocks: z.array(blockSchema).min(1) })).min(1),
  faqHeading: text,
  faq: z.array(faqEntrySchema).min(1),
});

export type ServersContent = z.infer<typeof serversContentSchema>;
export type ServerCountryText = z.infer<typeof countrySchema>;

const contentFile = (locale: Locale) => `servers/servers.${locale}.json`;

/** The text of /servers in `locale`, or null while the English text is not in place. */
export async function getServersContent(locale: Locale): Promise<ServersContent | null> {
  if (!hasContent(contentFile('en'))) return null;
  return readContentJson(serversContentSchema, contentFile(locale));
}

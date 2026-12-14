import { readContent } from '@/lib/content/files';
import { fillConfig } from './fillConfig';
import { fillPlanFigures, fillPrices } from '@/lib/pricing/fillPrices';
import { type Localized, type SiteDocument, siteDocumentSchema } from '@/lib/types/blocks';

// The policies, the white paper, the partner program terms and llms.txt: the real files from the
// assets repository, or the stand-ins from deps/placeholders/content/ (lib/content/files.ts). The
// partner terms have no stand-in (lib/partners/content.ts).

export type SiteDocumentName = 'privacy' | 'terms' | 'bandwidth' | 'white-paper' | 'partner-terms';

/** Where a document is, under content/. */
export const siteDocumentFile = (name: SiteDocumentName) => `documents/${name}.json`;

/**
 * One document, validated, with its configuration tokens and the catalogue's figures filled (the partner
 * terms state the program's figures as {{partners.*}} tokens; an unknown token stops the build).
 */
export function getSiteDocument(name: SiteDocumentName): SiteDocument {
  const raw: unknown = JSON.parse(fillPlanFigures(fillConfig(readContent(siteDocumentFile(name)))));
  const parsed = siteDocumentSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(
      `content/documents/${name}.json: ${parsed.error.issues.map((issue) => issue.path.join('.')).join(', ')}`,
    );
  }
  return parsed.data;
}

/** The value for a locale, English when the document has none for it. */
export const inLocale = <T>(value: Localized<T>, locale: string): T => value[locale] ?? value.en;

/** /llms.txt with its configuration and price tokens filled. */
export function getLlmsTxt(): string {
  return fillPrices(fillConfig(readContent('llms.txt')));
}

import { z } from 'zod';

export const policyBlockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('p'), text: z.string() }),
  z.object({ type: z.literal('ul'), items: z.array(z.string()) }),
  z.object({ type: z.literal('ol'), items: z.array(z.string()) }),
]);

export const policyItemSchema = z.object({
  term: z.string(),
  blocks: z.array(policyBlockSchema),
  divider: z.boolean().optional(),
});

export type PolicyBlock = z.infer<typeof policyBlockSchema>;
export type PolicyItem = z.infer<typeof policyItemSchema>;

/** A value by locale; English is required and stands in for a locale that is missing. */
const localized = <T extends z.ZodType>(schema: T) => z.object({ en: schema }).catchall(schema);

/**
 * A text of the operator kept outside the repository (content/documents/<name>.json): a policy
 * or the white paper. `header` is the lines under the title on the site's page, `appHeader` the
 * lines under it on the in-app page (/legal/...).
 */
export const siteDocumentSchema = z.object({
  title: localized(z.string()),
  /** The description in search results, for a page whose metadata is not in the messages (/partners/terms). */
  description: localized(z.string()).optional(),
  header: z.array(z.string()).default([]),
  appHeader: z.array(z.string()).default([]),
  items: localized(z.array(policyItemSchema)),
  footer: localized(z.string()).optional(),
});

export type SiteDocument = z.infer<typeof siteDocumentSchema>;
export type Localized<T> = { en: T } & Record<string, T>;

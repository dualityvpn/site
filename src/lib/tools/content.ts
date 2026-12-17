// The explanations and the FAQ under a free tool (/tools/<tool>): content/tools/<tool>.<locale>.json,
// put in place by deps/fetch.sh from the private assets (key site_tools). The tool itself, its title
// and its labels are in messages.json and work without them: a locale without its file (a public
// clone, or assets older than the text) shows the tool alone, with no FAQ structured data.
//
// Server only, like the landing pages: the text is not sent with the messages of every page.
import { z } from 'zod';
import type { Locale } from '@/i18n/locales';
import { hasContent } from '@/lib/content/files';
import { readContentJson } from '@/lib/content/json';
import { blockSchema, faqEntrySchema, text } from '@/lib/landing/content';

/** The tools whose text is in the private assets, by their path under /tools. */
export type ToolSlug = 'what-is-my-ip' | 'dns-leak-test';

const toolContentSchema = z.object({
  /** Sections under the tool, each a heading and its blocks (`[text](/path)` links to the site). */
  sections: z.array(z.object({ heading: text, blocks: z.array(blockSchema).min(1) })).min(1),
  faqHeading: text,
  faq: z.array(faqEntrySchema).min(1),
});

export type ToolContent = z.infer<typeof toolContentSchema>;

const contentFile = (tool: ToolSlug, locale: Locale) => `tools/${tool}.${locale}.json`;

/** The text under a tool in a locale; null when its file is not there. A malformed file stops the build. */
export function getToolContent(tool: ToolSlug, locale: Locale): ToolContent | null {
  const file = contentFile(tool, locale);
  return hasContent(file) ? readContentJson(toolContentSchema, file) : null;
}

// The dated reports a landing page shows above its text: where and since when the app was
// blocked, slowed down or out of service, each with its sources. One file per page, in no
// language (country codes, dates, keys and links), content/landing/<kind>/<slug>.status.json,
// from the private assets like the text (wiki page Landing-Pages). The labels are the site's
// (messages.json `LandingStatus`), country names and dates come from Intl in the page's language.
// A page without the file, or with no reports in it, shows nothing: the assets before v47 have
// no such file.
//
// Server only, like lib/landing/content.ts: the file is checked against its schema when it is
// read, and a malformed file stops the build on the page that uses it.
import { z } from 'zod';
import type { LandingRef } from '@/data/landing-pages';
import { hasContent } from '@/lib/content/files';
import { readContentJson } from '@/lib/content/json';
import { text } from '@/lib/landing/content';

export const REPORT_KINDS = ['block', 'partial-block', 'throttling', 'outage', 'store-removal'] as const;
export const REPORT_STATES = ['ongoing', 'lifted', 'unknown'] as const;

/** A day, or only its month or year when the sources give no more: 2026-11-16, 2022-09, 2009. */
const partialDate = z.string().regex(/^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/);

const sourceSchema = z.object({
  url: z.url({ protocol: /^https$/ }),
  /** The outlet or monitor as it names itself: the link text. */
  publisher: text,
  /** The day the source was published. */
  date: z.iso.date(),
});

const reportSchema = z
  .object({
    /** ISO 3166-1 alpha-2; none for a report that is not about one country (an outage everywhere). */
    country: z
      .string()
      .regex(/^[A-Z]{2}$/)
      .optional(),
    what: z.enum(REPORT_KINDS),
    since: partialDate,
    /** When it ended: only with `status: "lifted"`, and optional there. */
    until: partialDate.optional(),
    status: z.enum(REPORT_STATES),
    /** The day someone last looked for news on this report. */
    lastChecked: z.iso.date(),
    sources: z.array(sourceSchema).min(1),
  })
  .refine((report) => report.until === undefined || report.status === 'lifted', {
    path: ['until'],
    message: 'until is only for a lifted report',
  });

const statusFileSchema = z.object({
  /** The day a report was last added or changed in substance (YYYY-MM-DD): the page's dateModified. */
  updated: z.iso.date(),
  reports: z.array(reportSchema),
});

export type StatusReport = z.infer<typeof reportSchema>;
export type ReportKind = StatusReport['what'];
export type ReportState = StatusReport['status'];

/** The reports of a page, ongoing first, then the latest first; and when they changed and were last checked. */
export type LandingStatus = { updated: string; lastChecked: string; reports: StatusReport[] };

const statusFile = ({ kind, slug }: LandingRef) => `landing/${kind}/${slug}.status.json`;

const latest = (dates: string[]): string => dates.reduce((a, b) => (b > a ? b : a));

const stateOrder: Record<ReportState, number> = { ongoing: 0, unknown: 1, lifted: 2 };

/** The page's reports; none when the file is missing or lists none. */
export function getLandingStatus(ref: LandingRef): LandingStatus | undefined {
  const file = statusFile(ref);
  if (!hasContent(file)) return undefined;
  const { updated, reports } = readContentJson(statusFileSchema, file);
  if (reports.length === 0) return undefined;
  return {
    updated,
    lastChecked: latest(reports.map((report) => report.lastChecked)),
    reports: [...reports].sort((a, b) => stateOrder[a.status] - stateOrder[b.status] || b.since.localeCompare(a.since)),
  };
}

/** The day the page's text or its reports last changed, whichever is later: dateModified and the sitemap's lastmod. */
export function landingModified(textUpdated: string | undefined, status: LandingStatus | undefined) {
  const dates = [textUpdated, status?.updated].filter((date) => date !== undefined);
  return dates.length > 0 ? latest(dates) : undefined;
}

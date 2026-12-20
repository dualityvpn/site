import fs from 'fs';
import path from 'path';
import { z } from 'zod';

// The operator's own figures (how many people use the apps, in how many countries the servers are)
// are not in this repository: deps/fetch.sh puts content/site/facts.json in place from the private
// assets, or the stand-in from deps/placeholders/content/site/. next.config.ts reads it once at
// build time and hands the values to the code as SITE_FACT_* (lib/config/site-facts.ts).
const siteFactsSchema = z.object({
  users: z.number().int().positive(),
  serverCountries: z.number().int().positive(),
});

export type SiteFacts = z.infer<typeof siteFactsSchema>;

/** content/site/facts.json, checked; a missing or malformed file stops the build. */
export function readSiteFacts(root: string = process.cwd()): SiteFacts {
  const file = path.join(root, 'content', 'site', 'facts.json');
  if (!fs.existsSync(file)) {
    throw new Error('content/site/facts.json is missing: run deps/fetch.sh (see https://github.com/dualityvpn/site/wiki/Build)');
  }
  return siteFactsSchema.parse(JSON.parse(fs.readFileSync(file, 'utf-8')));
}

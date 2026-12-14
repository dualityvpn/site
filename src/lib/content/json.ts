import { z } from 'zod';
import { readContent } from '@/lib/content/files';
import { fillPlanFigures, fillPrices } from '@/lib/pricing/fillPrices';

/**
 * content/<relative>: a JSON text of the operator, with the catalogue's figures in place of the
 * price and plan tokens, checked against its schema. A malformed file stops the build, naming the
 * fields that do not match.
 */
export function readContentJson<T>(schema: z.ZodType<T>, relative: string): T {
  return parseContentJson(schema, readContent(relative), relative);
}

/**
 * A JSON text of the operator (named `relative` in errors), with the catalogue's figures in place of
 * the tokens, checked against its schema: readContentJson for a text that is read some other way
 * first, such as only the part of a file a page shows.
 */
export function parseContentJson<T>(schema: z.ZodType<T>, json: string, relative: string): T {
  const parsed = schema.safeParse(JSON.parse(fillPlanFigures(fillPrices(json))));
  if (!parsed.success) {
    throw new Error(`content/${relative}: ${parsed.error.issues.map((issue) => issue.path.join('.')).join(', ')}`);
  }
  return parsed.data;
}

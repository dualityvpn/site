// Where sign-in and sign-up return to (`/signin?next=/partner`). Only a path of this site is taken: a
// value that could leave the site (`//evil.com`, `https://evil.com`, `/\evil.com`, or any of them
// percent-encoded) is dropped, and the page goes to its usual place. No open redirect.
import { locales } from '@/i18n/locales';

/** The query parameter that carries the return path. */
export const RETURN_PARAM = 'next';

/** Any origin: a path resolved against it must stay on it. */
const PROBE_ORIGIN = 'https://return-path.invalid';

/** Percent-decoded until it no longer changes (a few rounds): `%252F` hides `/` twice. */
function fullyDecoded(value: string): string | null {
  let current = value;
  for (let round = 0; round < 3; round += 1) {
    let next: string;
    try {
      next = decodeURIComponent(current);
    } catch {
      return null;
    }
    if (next === current) return current;
    current = next;
  }
  return null;
}

/**
 * The return path in `value` when it is a path of this site (`/partner`, `/ru/partner?tab=links`), else
 * undefined. Refused: anything not starting with one `/`, a backslash or a control character anywhere
 * (also once decoded), and anything a browser would resolve to another origin.
 */
export function safeReturnPath(value: string | string[] | null | undefined): string | undefined {
  if (typeof value !== 'string' || value.length === 0 || value.length > 512) return undefined;
  const decoded = fullyDecoded(value);
  if (decoded === null) return undefined;
  for (const form of [value, decoded]) {
    if (!form.startsWith('/') || form.startsWith('//')) return undefined;
    // eslint-disable-next-line no-control-regex
    if (/[\\\u0000-\u001f\u007f]/.test(form)) return undefined;
  }
  let url: URL;
  try {
    url = new URL(value, PROBE_ORIGIN);
  } catch {
    return undefined;
  }
  if (url.origin !== PROBE_ORIGIN) return undefined;
  return `${url.pathname}${url.search}${url.hash}`;
}

/** `path` in `locale` when it names no locale of its own: `/partner` → `/ru/partner`, `/es/partner` stays. */
export function localizedReturnPath(path: string, locale: string): string {
  const first = path.split(/[/?#]/)[1];
  return (locales as readonly string[]).includes(first) ? path : `/${locale}${path}`;
}

/** Where a page goes after signing in: the safe return path in `locale`, else `fallback`. */
export function returnTarget(value: string | string[] | null | undefined, locale: string, fallback: string): string {
  const path = safeReturnPath(value);
  return path ? localizedReturnPath(path, locale) : fallback;
}

/** `href` carrying the return path, when there is one: `/registration` → `/registration?next=%2Fpartner`. */
export function withReturnPath(href: string, path: string | undefined): string {
  return path ? `${href}?${new URLSearchParams({ [RETURN_PARAM]: path })}` : href;
}

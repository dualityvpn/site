import { readdirSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import sitemap from '@/app/sitemap';
import { permanentRedirect } from '@/lib/seo/redirects';
import { SITE_URL } from '@/lib/config/config';

// The sitemap's hreflang map, checked without a build or a network: every alternate links back,
// every page names an x-default, and every address it lists is a page of the route table that
// the proxy serves where it is (no redirect).

/** A sitemap address and its hreflang alternates (hreflang → address, x-default included). */
type Entry = { url: string; languages: ReadonlyMap<string, string> };

const toLanguages = (languages: Partial<Record<string, string>> = {}): ReadonlyMap<string, string> =>
  new Map(Object.entries(languages).filter((pair): pair is [string, string] => pair[1] !== undefined));

const entries: Entry[] = sitemap().map(({ url, alternates }) => ({
  url,
  languages: toLanguages(alternates?.languages),
}));
const byUrl = new Map(entries.map((entry) => [entry.url, entry]));

/** The page's locale: the first segment of its path. */
const localeOf = (url: string): string => new URL(url).pathname.split('/')[1];

/** Every page of the app as a pattern of its path: a `[param]` segment matches one segment, `[...param]` the rest. */
function pageRoutes(dir: string, segments: string[] = []): RegExp[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    if (item.isFile()) {
      return item.name === 'page.tsx' ? [new RegExp(`^/${segments.join('/')}$`)] : [];
    }
    if (!item.isDirectory()) return [];
    const name = item.name;
    // A route group `(name)` adds no segment.
    const segment = /^\(.+\)$/.test(name)
      ? []
      : /^\[\.\.\..+\]$/.test(name)
        ? ['.+']
        : /^\[.+\]$/.test(name)
          ? ['[^/]+']
          : [name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')];
    return pageRoutes(path.join(dir, name), [...segments, ...segment]);
  });
}

const routes = pageRoutes(path.join(process.cwd(), 'src/app'));

test('the sitemap lists pages', () => {
  expect(entries.length).toBeGreaterThan(0);
});

test('every page names an x-default that is in the sitemap', () => {
  const problems = entries.flatMap(({ url, languages }) => {
    const xDefault = languages.get('x-default');
    if (!xDefault) return [`${url}: no x-default`];
    return byUrl.has(xDefault) ? [] : [`${url}: x-default ${xDefault} is not in the sitemap`];
  });
  expect(problems).toEqual([]);
});

test('every page lists itself under its own locale', () => {
  const problems = entries
    .filter(({ url, languages }) => languages.get(localeOf(url)) !== url)
    .map(({ url, languages }) => `${url}: hreflang ${localeOf(url)} is ${languages.get(localeOf(url))}`);
  expect(problems).toEqual([]);
});

test('every alternate links back', () => {
  const problems = entries.flatMap(({ url, languages }) =>
    [...languages]
      .filter(([hreflang]) => hreflang !== 'x-default')
      .flatMap(([hreflang, href]) => {
        const alternate = byUrl.get(href);
        if (!alternate) return [`${url}: alternate ${hreflang} ${href} is not in the sitemap`];
        if (localeOf(href) !== hreflang) return [`${url}: alternate ${hreflang} points to ${href}`];
        return alternate.languages.get(localeOf(url)) === url ? [] : [`${href}: no return link to ${url}`];
      }),
  );
  expect(problems).toEqual([]);
});

test('every address is a page of the route table', () => {
  const problems = entries
    .map(({ url }) => url)
    .filter((url) => !url.startsWith(`${SITE_URL}/`) || !routes.some((route) => route.test(new URL(url).pathname)))
    .map((url) => `${url}: no page`);
  expect(problems).toEqual([]);
});

test('the proxy redirects none of the addresses', () => {
  const problems = entries.flatMap(({ url }) => {
    const { pathname, search, host } = new URL(url);
    const redirect = permanentRedirect(pathname, search, host);
    return redirect ? [`${url}: redirected to ${redirect}`] : [];
  });
  expect(problems).toEqual([]);
});

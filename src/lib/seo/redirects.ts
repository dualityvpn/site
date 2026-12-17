import { defaultLocale, locales } from '@/i18n/locales';
import { serverCountryRedirect } from '@/data/server-locations';

// The permanent redirects of the proxy (src/proxy.ts), apart from next-intl's. Kept free of
// Next.js imports so that tests/hreflang.spec.ts checks the sitemap against them.

const UNPREFIXED_CONTENT =
  /^\/(blog|servers|tools|white-paper|routing|press|partners|vpn-for|vpn-for-country|not-working)(\/|$)/;

const SECTION_FIRST_PAGE: Record<string, string> = {
  tools: '/tools/ip-leak-test',
  legal: '/legal/tos',
};
const SECTION_INDEX = new RegExp(`^(?:/(${locales.join('|')}))?/(${Object.keys(SECTION_FIRST_PAGE).join('|')})$`);
const SERVER_COUNTRY = new RegExp(`^(?:/(${locales.join('|')}))?/servers/([^/]+)$`);

/**
 * Where a request goes for good (308), relative to the requested URL or absolute; undefined when
 * it is served where it is. `host` is the public host (the Host header behind the proxy).
 *
 * The trailing slash is dropped here rather than by Next.js (`skipTrailingSlashRedirect` in
 * next.config.ts), so that /fa/servers/germany/ reaches /fa/servers#germany in one 308, not two.
 */
export function permanentRedirect(pathname: string, search: string, host: string): string | undefined {
  const path = pathname.replace(/\/+$/, '') || '/';

  // www to non-www (www.dualityvpn.io → dualityvpn.io): one address per page.
  if (host.startsWith('www.')) {
    return `https://${host.slice('www.'.length)}${path}${search}`;
  }

  // The root goes to /en, so that / and /en are not two addresses of one page. Visitors switch
  // language with the language selector in the header.
  if (path === '/') {
    return `/${defaultLocale}`;
  }

  // A section without a page of its own goes to its first page: /tools and /legal are only
  // folders, and Google kept reporting them (and their localized forms) as not found.
  const sectionIndex = SECTION_INDEX.exec(path);
  if (sectionIndex) {
    return `/${sectionIndex[1] ?? defaultLocale}${SECTION_FIRST_PAGE[sectionIndex[2]]}`;
  }

  // The pages of one server country were folded into /servers: each goes to its row there, in one
  // step, with or without a locale prefix (data/server-locations.ts).
  const serverCountry = SERVER_COUNTRY.exec(path);
  const serverTarget = serverCountry && serverCountryRedirect(serverCountry[2]);
  if (serverCountry && serverTarget) {
    return `/${serverCountry[1] ?? defaultLocale}${serverTarget}`;
  }

  // Content pages without a locale prefix go to the default locale. next-intl would answer 307
  // by the visitor's language, and Google kept /blog/<slug> as a second URL of /en/blog/<slug>.
  // App pages (pricing, download, sign-in, Telegram) keep language detection.
  if (UNPREFIXED_CONTENT.test(path)) {
    return `/${defaultLocale}${path}${search}`;
  }

  // Addresses end without a slash (trailingSlash: false).
  return path === pathname ? undefined : `${path}${search}`;
}

import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { serverCountryRedirect } from './data/server-locations';
import { NextRequest, NextResponse } from 'next/server';

const intlMiddleware = createMiddleware(routing);

const UNPREFIXED_CONTENT =
  /^\/(blog|servers|tools|white-paper|routing|press|partners|vpn-for|vpn-for-country|not-working)(\/|$)/;

const SECTION_FIRST_PAGE: Record<string, string> = {
  tools: '/tools/ip-leak-test',
  legal: '/legal/tos',
};
const SECTION_INDEX = new RegExp(
  `^(?:/(${routing.locales.join('|')}))?/(${Object.keys(SECTION_FIRST_PAGE).join('|')})/?$`,
);
const SERVER_COUNTRY = new RegExp(`^(?:/(${routing.locales.join('|')}))?/servers/([^/]+)/?$`);

export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Redirect www to non-www (e.g., www.dualityvpn.io → dualityvpn.io)
  // This prevents duplicate content issues between www and non-www versions.
  // Behind the proxy the public host is in the Host header, not in request.nextUrl.
  const host = request.headers.get('host') ?? request.nextUrl.hostname;
  if (host.startsWith('www.')) {
    return NextResponse.redirect(`https://${host.slice('www.'.length)}${pathname}${search}`, 308);
  }

  // Permanently redirect root path to /en
  // This prevents Google from treating / and /en as duplicate pages
  // Users can switch language using the language selector in the header
  if (pathname === '/') {
    return NextResponse.redirect(new URL('/en', request.url), 308);
  }

  // A section without a page of its own goes to its first page for good: /tools and /legal are
  // only folders, and Google kept reporting them (and their localized forms) as not found.
  const sectionIndex = SECTION_INDEX.exec(pathname);
  if (sectionIndex) {
    const locale = sectionIndex[1] ?? routing.defaultLocale;
    return NextResponse.redirect(new URL(`/${locale}${SECTION_FIRST_PAGE[sectionIndex[2]]}`, request.url), 308);
  }

  // The pages of one server country were folded into /servers: each goes to its row there for good,
  // in one step, with or without a locale prefix (data/server-locations.ts).
  const serverCountry = SERVER_COUNTRY.exec(pathname);
  const serverTarget = serverCountry && serverCountryRedirect(serverCountry[2]);
  if (serverCountry && serverTarget) {
    const locale = serverCountry[1] ?? routing.defaultLocale;
    return NextResponse.redirect(new URL(`/${locale}${serverTarget}`, request.url), 308);
  }

  // Content pages without a locale prefix go to the default locale for good. next-intl would
  // answer 307 by the visitor's language, and Google kept /blog/<slug> as a second URL of
  // /en/blog/<slug>. App pages (pricing, download, sign-in, Telegram) keep language detection.
  if (UNPREFIXED_CONTENT.test(pathname)) {
    return NextResponse.redirect(new URL(`/${routing.defaultLocale}${pathname}${search}`, request.url), 308);
  }

  // Store original pathname BEFORE intl middleware processes it
  const originalPathname = request.nextUrl.pathname;

  const response = intlMiddleware(request) || NextResponse.next();

  // Add original pathname to headers for server components
  response.headers.set('x-pathname', originalPathname);

  return response;
}

export const config = {
  // Match all pathnames except for
  // - API routes
  // - Next.js internals
  // - Static files
  matcher: ['/', '/(en|es|pt|ru|tr|id|ar|fa)/:path*', '/((?!api|_next|_vercel|.*\\..*).*)',]
};

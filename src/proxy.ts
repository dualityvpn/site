import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextRequest, NextResponse } from 'next/server';
import { permanentRedirect } from './lib/seo/redirects';

const intlMiddleware = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Behind the proxy the public host is in the Host header, not in request.nextUrl.
  const host = request.headers.get('host') ?? request.nextUrl.hostname;
  const redirect = permanentRedirect(pathname, search, host);
  if (redirect) {
    return NextResponse.redirect(new URL(redirect, request.url), 308);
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

import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

import path from 'path';
import { locales } from './src/i18n/locales';
import { MINI_APP_PATH, TELEGRAM_WEB_ORIGIN } from './src/lib/config/config';
import { readSiteFacts } from './src/lib/content/site-facts';

const siteFacts = readSiteFacts();

const securityHeaders = [
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  },
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
];

const nextConfig: NextConfig = {
  output: 'standalone',
  // The operator's figures from the private assets (lib/config/site-facts.ts reads them).
  env: {
    SITE_FACT_USERS: String(siteFacts.users),
    SITE_FACT_SERVER_COUNTRIES: String(siteFacts.serverCountries),
  },
  // duality-config reads its JSON with node:fs at runtime: the catalogue named by
  // DUALITY_CONFIG_CATALOG (the image copies catalog/ next to the server), else its
  // own. Keep it out of the bundle and copy its files into the standalone output
  // explicitly, otherwise the production server cannot find them.
  serverExternalPackages: ['duality-config'],
  outputFileTracingIncludes: {
    '/**': ['./node_modules/duality-config/**/*'],
  },
  trailingSlash: false, // Enforce no trailing slashes for consistent URLs
  // The proxy drops the trailing slash itself, in the same 308 as its other redirects
  // (lib/seo/redirects.ts): Next's own redirect ran first and made a second hop.
  skipTrailingSlashRedirect: true,
  // Metadata (title, canonical, hreflang, Open Graph) in <head> for every client. With Next's default
  // streaming metadata Googlebot got it in <body>, where Google ignores canonical and hreflang.
  htmlLimitedBots: /.*/,
  sassOptions: {
    // `@use 'styles/variables'` in the .module.scss files resolves against src/: includePaths for
    // Sass's legacy API, loadPaths for the modern one that Turbopack uses.
    includePaths: [path.resolve('./src')],
    loadPaths: [path.resolve('./src')],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      {
        // Marketing/static HTML may use bf-cache; only API responses need no-store.
        source: '/((?!api|_next/static|_next/image|favicon.ico).*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, must-revalidate',
          },
        ],
      },
      {
        // The Telegram Mini App: Telegram Web (web.telegram.org) shows it in an
        // iframe, which X-Frame-Options: SAMEORIGIN above would block. A CSP
        // frame-ancestors directive takes precedence over X-Frame-Options in
        // browsers that support it, and allows exactly this site and Telegram Web.
        source: `/:locale(${locales.join('|')})${MINI_APP_PATH}/:path*`,
        headers: [{ key: 'Content-Security-Policy', value: `frame-ancestors 'self' ${TELEGRAM_WEB_ORIGIN}` }],
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

export default withNextIntl(nextConfig);

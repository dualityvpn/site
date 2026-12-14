import {defineRouting} from 'next-intl/routing';
import {createNavigation} from 'next-intl/navigation';
import {locales, defaultLocale} from './locales';

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'always', // Always show locale prefix for consistent routing
  localeDetection: true, // Detect locale from Accept-Language header and NEXT_LOCALE cookie
  // No `Link` response header with the alternates: behind the proxy next-intl builds it with
  // http:// URLs and x-default = "/", which contradicts the https hreflang tags in the page head
  // (Google showed the site as http://dualityvpn.io).
  alternateLinks: false,
});

// Create navigation helpers for use in components
export const {Link, redirect, permanentRedirect, usePathname, useRouter} = createNavigation(routing);

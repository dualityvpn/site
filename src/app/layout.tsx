import React from 'react';
import type { Metadata } from 'next';
import '@/styles/reset.scss';
import './fonts.scss';
import './globals.scss';
import Script from 'next/script';
import { getLocale } from 'next-intl/server';
import { GTM_ID, MINI_APP_PATH } from '@/lib/config/config';
import { locales, rtlLocales } from '@/i18n/locales';
import { WHAT_IS_MY_IP_PATH } from '@/data/tools';

// No Google Tag Manager (and its cookie banner) under these paths. Account pages are left out
// because their URLs carry sign-in codes, checkout session ids and account data.
const ACCOUNT_PATHS = ['/auth', '/signin', '/registration', '/restore-password', '/profile', '/success', '/delete_account'];
// The address tool shows the visitor's IP address and says it loads no analytics.
const UNTAGGED_TOOL_PATHS = [WHAT_IS_MY_IP_PATH];
const NO_TAG_PATHS = [
  '/legal',
  ...ACCOUNT_PATHS,
  ...locales.flatMap((l) => [
    `/${l}/legal`,
    `/${l}${MINI_APP_PATH}`,
    ...[...ACCOUNT_PATHS, ...UNTAGGED_TOOL_PATHS].map((p) => `/${l}${p}`),
  ]),
];

export const metadata: Metadata = {
  title: 'Duality VPN',
  description: 'Take the next step to becoming your own privacy hero',
  manifest: '/manifest.webmanifest',
  viewport: 'width=device-width, initial-scale=1',
  icons: {
    icon: [{ url: '/favicon.ico' }, { url: '/icon.png', sizes: '512x512' }],
    apple: [{ url: '/apple-icon.png', sizes: '180x180' }],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html lang={locale} dir={rtlLocales.includes(locale) ? 'rtl' : 'ltr'}>
      <head>
        {/* --- Google Tag Manager (deferred until idle) ---
            Only when NEXT_PUBLIC_GTM_ID is set. Not on the legal pages (the apps' web views;
            Apple 5.1.1(iv)), in the Telegram Mini App or on the account pages. */}
        {GTM_ID && (
          <Script
            id="gtm-init"
            strategy="lazyOnload"
          >
            {`
            if (!${JSON.stringify(NO_TAG_PATHS)}.some(function(p){var path=window.location.pathname;return path===p||path.indexOf(p+'/')===0;}))
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${GTM_ID}');
            `}
          </Script>
        )}
        {/* --- End Google Tag Manager --- */}
      </head>

      <body>
        {/* --- Google Tag Manager (noscript) --- */}
        {GTM_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        )}
        {/* --- End Google Tag Manager (noscript) --- */}

        {children}
      </body>
    </html>
  );
}

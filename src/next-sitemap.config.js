/* eslint-disable no-undef */

// Same origin as SITE_URL in lib/config/config.ts (this file is CommonJS and cannot import it).
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://dualityvpn.io').replace(/\/+$/, '');

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl,
  generateRobotsTxt: true,
  generateIndexSitemap: false,

  // Exclude everything - we're using Next.js built-in sitemap.ts
  // This config is only for generating robots.txt
  exclude: ['*'],

  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
      },
    ],
    additionalSitemaps: [
      `${siteUrl}/sitemap.xml`,
    ],
  },
};

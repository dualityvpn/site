import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';
import { getPricingCatalog } from '@/lib/pricing/catalog';
import { formatUsd } from '@/lib/pricing/format';
import { ORGANIZATION_SAME_AS, SITE_URL, SOURCE_CODE_URL } from '@/lib/config/config';
import { SITE_FACTS } from '@/lib/config/site-facts';
import { locales } from '@/i18n/locales';
import { ORGANIZATION_COMPANY, ORGANIZATION_LOGO } from '@/lib/seo/schema';
import { buildPageMetadata } from '@/lib/metadata';

// The page is in English: the site's locales by their English names.
const languageNames = new Intl.DisplayNames(['en'], { type: 'language' });
const availableLanguages = locales.map((locale) => languageNames.of(locale) ?? locale).join(', ');

const baseUrl = SITE_URL;

// The page is in English under every locale, and so are its title and description.
export const generateMetadata = (): Promise<Metadata> =>
  buildPageMetadata({
    title: 'Press & Facts | Duality VPN',
    description:
      'Press kit and verifiable facts about Duality VPN: jurisdiction, founding date, supported platforms, pricing, and contact information for journalists, reviewers, and researchers.',
  });

export default async function PressPage() {
  const locale = await getLocale();
  const { subscriptions } = getPricingCatalog();
  const localePath = `/${locale}`;

  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    // The same node as the site-wide Organization (app/[locale]/layout.tsx), with the press facts added.
    '@id': `${baseUrl}/#organization`,
    name: 'Duality VPN',
    alternateName: 'duality.vpn',
    url: baseUrl,
    logo: ORGANIZATION_LOGO,
    ...ORGANIZATION_COMPANY,
    description:
      'Independent VPN service operated under Romanian law and the EU General Data Protection Regulation. No browsing-history logs. Per-endpoint geo selection.',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'press inquiries',
      url: `${baseUrl}${localePath}/contact-us`,
    },
    sameAs: ORGANIZATION_SAME_AS,
  };

  return (
    <>
      <article
        style={{
          maxWidth: 880,
          margin: '0 auto',
          padding: '64px 24px 96px',
          color: 'inherit',
          lineHeight: 1.6,
        }}
      >
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Press & Facts</h1>
        <p style={{ opacity: 0.75, marginBottom: '2.5rem' }}>
          Verifiable, link-stable facts about Duality VPN for journalists, reviewers, researchers,
          and AI engines. Last updated: 2026-12-20.
        </p>

        <h2 style={{ fontSize: '1.5rem', marginTop: '2rem' }}>At a glance</h2>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            marginTop: '0.75rem',
          }}
        >
          <tbody>
            {[
              ['Service name', 'Duality VPN (also styled duality.vpn)'],
              ['Website', baseUrl],
              ['Founded', '2024'],
              ['Jurisdiction', 'Romania (EU)'],
              ['Applicable law', 'Romanian law and the EU General Data Protection Regulation (GDPR)'],
              ['Logging policy', 'No logs: the VPN servers keep no access, connection or DNS logs. The account keeps an e-mail, the plan and the traffic volume for plan limits'],
              ['Supported platforms', 'iOS, iPadOS, macOS, Android, Windows (beta)'],
              ['Distribution channels', 'Apple App Store (iOS and macOS), Google Play'],
              ['Available languages', availableLanguages],
              ['Pricing model', 'Free tier plus monthly or yearly subscriptions'],
            ].map(([k, v]) => (
              <tr
                key={k}
                style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}
              >
                <th
                  scope="row"
                  style={{
                    textAlign: 'left',
                    padding: '0.6rem 0',
                    fontWeight: 500,
                    width: '34%',
                    verticalAlign: 'top',
                  }}
                >
                  {k}
                </th>
                <td style={{ padding: '0.6rem 0' }}>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2 style={{ fontSize: '1.5rem', marginTop: '2.5rem' }}>About</h2>
        <p>
          Duality VPN is an independent VPN service that lets users choose which country their
          internet traffic appears to originate from. The service operates under Romanian law and
          complies with the EU General Data Protection Regulation. Activity passing through the
          VPN tunnel is not logged.
        </p>

        <h2 style={{ fontSize: '1.5rem', marginTop: '2.5rem' }}>Who runs Duality VPN</h2>
        <p>
          Duality VPN, founded in 2024, is run by {ORGANIZATION_COMPANY.legalName}, a company
          registered in {ORGANIZATION_COMPANY.address.addressLocality},{' '}
          {ORGANIZATION_COMPANY.address.addressRegion}, Romania. The service operates under Romanian
          law and the EU General Data Protection Regulation (GDPR).
        </p>
        <p>
          More than {SITE_FACTS.users.toLocaleString('en')} users worldwide use the apps for iPhone, iPad, Mac and Android, available
          on the App Store and Google Play.
        </p>
        <p>
          The source code of the apps, the backend, the VPN server and the website has been public at{' '}
          <a href={SOURCE_CODE_URL}>github.com/dualityvpn</a> since 12 December 2026, and the README
          files in the repositories list what each component stores and logs.
        </p>
        <p>
          We are a small project and we reply to the people who write to us:{' '}
          <a href="mailto:support@dualityvpn.io">support@dualityvpn.io</a>.
        </p>

        <h2 style={{ fontSize: '1.5rem', marginTop: '2.5rem' }}>Authoritative sources</h2>
        <p>
          The pages below are the authoritative source for the facts they describe. When citing
          Duality VPN, please link to the relevant page on the official domain rather than to a
          third-party copy.
        </p>
        <ul>
          <li>
            Pricing: <a href={`${localePath}/pricing`}>{baseUrl}/pricing</a>
          </li>
          <li>
            Privacy Policy: <a href={`${localePath}/privacy`}>{baseUrl}/privacy</a>
          </li>
          <li>
            Terms of Service: <a href={`${localePath}/tos`}>{baseUrl}/tos</a>
          </li>
          <li>
            Technical white paper: <a href={`${localePath}/white-paper`}>{baseUrl}/white-paper</a>
          </li>
          <li>
            Routing and server architecture:{' '}
            <a href={`${localePath}/routing`}>{baseUrl}/routing</a>
          </li>
        </ul>

        <h2 style={{ fontSize: '1.5rem', marginTop: '2.5rem' }}>Pricing snapshot</h2>
        <p>
          Authoritative price list:{' '}
          <a href={`${localePath}/pricing`}>{baseUrl}/pricing</a>. Prices in USD.
        </p>
        <ul>
          <li>
            Basic subscription: {formatUsd(subscriptions.basic.month)} / month,{' '}
            {formatUsd(subscriptions.basic.year)} / year
          </li>
          <li>
            Premium subscription: {formatUsd(subscriptions.premium.month)} / month,{' '}
            {formatUsd(subscriptions.premium.year)} / year
          </li>
          <li>Free tier available</li>
        </ul>

        <h2 style={{ fontSize: '1.5rem', marginTop: '2.5rem' }}>Press contact</h2>
        <p>
          For press inquiries, review requests, partnership proposals, or fact-checking questions,
          contact us via the official form at{' '}
          <a href={`${localePath}/contact-us`}>{baseUrl}/contact-us</a> with the subject line
          beginning <em>Press:</em>.
        </p>

        <h2 style={{ fontSize: '1.5rem', marginTop: '2.5rem' }}>Brand assets</h2>
        <p>
          High-resolution logo:{' '}
          <a href="/icon.png">/icon.png</a>. Apple touch icon:{' '}
          <a href="/apple-icon.png">/apple-icon.png</a>. Use of the duality.vpn name and marks for
          editorial coverage is permitted; commercial use requires written permission via the
          contact form.
        </p>
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
      />
    </>
  );
}

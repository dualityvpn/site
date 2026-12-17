import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { getPageMetadata } from '@/lib/metadata';
import { canonicalUrl } from '@/lib/seo/urls';
import { faqPageJsonLd, webApplicationJsonLd } from '@/lib/seo/schema';
import { getToolContent } from '@/lib/tools/content';
import { ipFamily } from '@/lib/tools/ip';
import { readClientIp, readEdgeLocation } from '@/lib/utils/client-ip';
import WhatIsMyIp from '@/components/WhatIsMyIp/WhatIsMyIp';

const PAGE_PATH = '/tools/what-is-my-ip';
const IP_LEAK_TEST_PATH = '/tools/ip-leak-test';

// A country code an edge gives, not its "unknown" (XX) or "Tor" (T1) markers.
const COUNTRY_CODE = /^(?!XX|T1)[A-Z]{2}$/;

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = () => getPageMetadata('whatIsMyIp');

// The page reads the request's headers, so it is rendered for each request and never cached:
// the address in the HTML is the visitor's own. Nothing of it is stored.
export default async function WhatIsMyIpPage({ params }: Props) {
  const { locale } = await params;
  const known = routing.locales.find((l) => l === locale);
  if (!known) notFound();

  const requestHeaders = await headers();
  const address = readClientIp(requestHeaders);
  const family = address ? ipFamily(address) : null;
  const ip = family ? address : null;
  const { country } = readEdgeLocation(requestHeaders);
  const content = getToolContent('what-is-my-ip', known);

  const t = await getTranslations('WhatIsMyIp.schema');
  const pageUrl = canonicalUrl(known, PAGE_PATH);
  const schema = [
    webApplicationJsonLd(pageUrl, { name: t('toolName'), description: t('toolDescription') }),
    ...(content ? [faqPageJsonLd(content.faq)] : []),
  ];

  return (
    <>
      <WhatIsMyIp
        locale={known}
        ip={ip}
        family={family}
        country={country && COUNTRY_CODE.test(country) ? country : null}
        userAgent={requestHeaders.get('user-agent')}
        acceptLanguage={requestHeaders.get('accept-language')}
        content={content}
        ipLeakTestPath={IP_LEAK_TEST_PATH}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </>
  );
}

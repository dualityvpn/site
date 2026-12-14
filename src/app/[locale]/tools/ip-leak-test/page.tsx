import IpLeakTestClient from './IpLeakTestClient';
import { getLocale, getTranslations } from 'next-intl/server';
import { canonicalUrl } from '@/lib/seo/urls';
import { getPageMetadata } from '@/lib/metadata';

const PAGE_PATH = '/tools/ip-leak-test';

export const generateMetadata = () => getPageMetadata('ipLeakTest');

export default async function IpLeakTestPage() {
  const pageUrl = canonicalUrl(await getLocale(), PAGE_PATH);
  const t = await getTranslations('IpLeakTest.schema');
  const faq = (['leak', 'how', 'store'] as const).map((topic) => ({
    '@type': 'Question',
    name: t(`${topic}Question`),
    acceptedAnswer: {
      '@type': 'Answer',
      text: t(`${topic}Answer`),
    },
  }));
  const toolSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${pageUrl}#tool`,
        name: t('toolName'),
        url: pageUrl,
        applicationCategory: 'SecurityApplication',
        operatingSystem: 'Web Browser',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        description: t('toolDescription'),
      },
      {
        '@type': 'FAQPage',
        mainEntity: faq,
      },
    ],
  };

  return (
    <>
      <IpLeakTestClient />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolSchema) }}
      />
    </>
  );
}

import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import DnsLeakTestClient from './DnsLeakTestClient';
import { routing } from '@/i18n/routing';
import { canonicalUrl } from '@/lib/seo/urls';
import { getPageMetadata } from '@/lib/metadata';
import { faqPageJsonLd, webApplicationJsonLd } from '@/lib/seo/schema';
import { getToolContent } from '@/lib/tools/content';
import { DNS_LEAK_API_URL } from '@/lib/config/config';
import { DNS_LEAK_TEST_PATH } from '@/data/tools';
import ToolText from '@/components/ToolText/ToolText';

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = () => getPageMetadata('dnsLeakTest');

export default async function DnsLeakTestPage({ params }: Props) {
  // The test needs its service: without it there is no page (src/data/tools.ts).
  if (!DNS_LEAK_API_URL) notFound();
  const { locale } = await params;
  const known = routing.locales.find((l) => l === locale);
  if (!known) notFound();

  // The explanations and the FAQ are in the private assets: without them the test shows alone.
  const content = getToolContent('dns-leak-test', known);
  const t = await getTranslations('DnsLeakTest.schema');
  const schema = [
    webApplicationJsonLd(canonicalUrl(known, DNS_LEAK_TEST_PATH), {
      name: t('toolName'),
      description: t('toolDescription'),
    }),
    ...(content ? [faqPageJsonLd(content.faq)] : []),
  ];

  return (
    <>
      <DnsLeakTestClient apiUrl={DNS_LEAK_API_URL}>
        {content && (
          <ToolText
            content={content}
            locale={known}
          />
        )}
      </DnsLeakTestClient>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </>
  );
}

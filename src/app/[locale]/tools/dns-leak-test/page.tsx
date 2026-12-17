import { notFound } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import DnsLeakTestClient from './DnsLeakTestClient';
import { canonicalUrl } from '@/lib/seo/urls';
import { getPageMetadata } from '@/lib/metadata';
import { toolSchema } from '@/lib/seo/tool-schema';
import { DNS_LEAK_API_URL } from '@/lib/config/config';
import { DNS_LEAK_FAQ_TOPICS, DNS_LEAK_TEST_PATH } from '@/data/tools';

export const generateMetadata = () => getPageMetadata('dnsLeakTest');

export default async function DnsLeakTestPage() {
  // The test needs its service: without it there is no page (src/data/tools.ts).
  if (!DNS_LEAK_API_URL) notFound();

  const pageUrl = canonicalUrl(await getLocale(), DNS_LEAK_TEST_PATH);
  const t = await getTranslations('DnsLeakTest.schema');
  const faq = DNS_LEAK_FAQ_TOPICS.map((topic) => ({
    question: t(`${topic}Question`),
    answer: t(`${topic}Answer`),
  }));
  const schema = toolSchema(pageUrl, { name: t('toolName'), description: t('toolDescription') }, faq);

  return (
    <>
      <DnsLeakTestClient apiUrl={DNS_LEAK_API_URL} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </>
  );
}

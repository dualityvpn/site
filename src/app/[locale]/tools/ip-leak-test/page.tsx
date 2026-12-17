import IpLeakTestClient from './IpLeakTestClient';
import { getLocale, getTranslations } from 'next-intl/server';
import { canonicalUrl } from '@/lib/seo/urls';
import { getPageMetadata } from '@/lib/metadata';
import { faqPageJsonLd, webApplicationJsonLd } from '@/lib/seo/schema';
import { IP_LEAK_FAQ_TOPICS, IP_LEAK_TEST_PATH } from '@/data/tools';

export const generateMetadata = () => getPageMetadata('ipLeakTest');

export default async function IpLeakTestPage() {
  const pageUrl = canonicalUrl(await getLocale(), IP_LEAK_TEST_PATH);
  const t = await getTranslations('IpLeakTest.schema');
  const faq = IP_LEAK_FAQ_TOPICS.map((topic) => ({
    question: t(`${topic}Question`),
    answer: t(`${topic}Answer`),
  }));
  const schema = [
    webApplicationJsonLd(pageUrl, { name: t('toolName'), description: t('toolDescription') }),
    faqPageJsonLd(faq),
  ];

  return (
    <>
      <IpLeakTestClient />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </>
  );
}

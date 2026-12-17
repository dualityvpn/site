import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { businessLocale, getBusinessContent, isBusinessPublished } from '@/lib/business/content';
import { buildPageMetadata } from '@/lib/metadata';
import BusinessPage from '@/components/BusinessPage/BusinessPage';

type Props = { params: Promise<{ locale: string }> };

// 404 until the text is in content/business, and under the locales it is not written in (lib/business/content.ts).
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const known = businessLocale(locale);
  if (!known || !isBusinessPublished()) return {};
  const content = await getBusinessContent(known);
  return buildPageMetadata({ title: content.metaTitle, description: content.metaDescription });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  const known = businessLocale(locale);
  if (!known || !isBusinessPublished()) notFound();
  return <BusinessPage locale={known} />;
}

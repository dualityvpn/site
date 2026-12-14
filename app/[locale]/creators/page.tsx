import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { getCreatorsContent, isCreatorsPublished } from '@/lib/creators/content';
import { buildPageMetadata } from '@/lib/metadata';
import CreatorsPage from '@/components/CreatorsPage/CreatorsPage';

type Props = { params: Promise<{ locale: string }> };

// 404 until the text is in content/creators (lib/creators/content.ts).
export async function generateMetadata(): Promise<Metadata> {
  if (!isCreatorsPublished()) return {};
  const content = await getCreatorsContent();
  return buildPageMetadata({ title: content.metaTitle, description: content.metaDescription });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  const known = routing.locales.find((l) => l === locale);
  if (!known || !isCreatorsPublished()) notFound();
  return <CreatorsPage locale={known} />;
}

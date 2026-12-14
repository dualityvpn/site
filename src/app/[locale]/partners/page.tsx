import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { getPartnersContent, isPartnersPublished, partnersTextLocale } from '@/lib/partners/content';
import { buildPageMetadata } from '@/lib/metadata';
import PartnersPage from '@/components/PartnersPage/PartnersPage';

type Props = { params: Promise<{ locale: string }> };

// 404 until the text is in content/partners with every term filled in (lib/partners/content.ts).
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isPartnersPublished()) return {};
  const content = await getPartnersContent(partnersTextLocale(locale));
  return buildPageMetadata({ title: content.metaTitle, description: content.metaDescription });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  const known = routing.locales.find((l) => l === locale);
  if (!known || !isPartnersPublished()) notFound();
  return <PartnersPage locale={known} />;
}

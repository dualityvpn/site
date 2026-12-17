import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { getServersContent } from '@/lib/servers/content';
import { buildPageMetadata } from '@/lib/metadata';
import ServersPage from '@/components/ServersPage/ServersPage';

type Props = { params: Promise<{ locale: string }> };

// The one page about the server locations; the pages of single countries lead to its rows (proxy.ts).
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const known = routing.locales.find((l) => l === locale);
  if (!known) return {};
  const content = await getServersContent(known);
  if (content) return buildPageMetadata({ title: content.metaTitle, description: content.metaDescription });
  const t = await getTranslations({ locale: known, namespace: 'ServerPage.index' });
  return buildPageMetadata({ title: t('metaTitle'), description: t('metaDescription') });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  const known = routing.locales.find((l) => l === locale);
  if (!known) notFound();
  return (
    <ServersPage
      locale={known}
      content={await getServersContent(known)}
    />
  );
}

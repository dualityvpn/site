import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { getRouterContent, isRouterGuidePublished } from '@/lib/router/content';
import { buildPageMetadata } from '@/lib/metadata';
import RouterPage from '@/components/RouterPage/RouterPage';

type Props = { params: Promise<{ locale: string }> };

// 404 until the text is in content/router (lib/router/content.ts). The apps' "Set up a router" screen opens it.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const known = routing.locales.find((l) => l === locale);
  if (!known || !isRouterGuidePublished()) return {};
  const content = await getRouterContent(known);
  return buildPageMetadata({ title: content.metaTitle, description: content.metaDescription });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  const known = routing.locales.find((l) => l === locale);
  if (!known || !isRouterGuidePublished()) notFound();
  return <RouterPage locale={known} />;
}

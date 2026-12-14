// The three routes of the landing pages (app/[locale]/<kind>/page.tsx and .../[slug]/page.tsx)
// differ only in their kind: each route file takes its exports from here. A page whose text is
// not in content/landing, and a hub without such a page, answer 404 (lib/landing/content.ts).
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Locale } from '@/i18n/locales';
import { routing } from '@/i18n/routing';
import type { LandingKind } from '@/data/landing-pages';
import {
  getLandingContent,
  getLandingUi,
  getPublishedLandingPage,
  landingTextLocale,
  publishedLandingPages,
} from '@/lib/landing/content';
import { buildPageMetadata } from '@/lib/metadata';
import LandingHub from '@/components/LandingPage/LandingHub';
import LandingPage from '@/components/LandingPage/LandingPage';

type HubProps = { params: Promise<{ locale: string }> };
type PageProps = { params: Promise<{ locale: string; slug: string }> };

function knownLocale(locale: string): Locale {
  const known = routing.locales.find((l) => l === locale);
  if (!known) notFound();
  return known;
}

const hasPages = (kind: LandingKind) => publishedLandingPages(kind).length > 0;

export function landingHubRoute(kind: LandingKind) {
  return {
    async generateMetadata({ params }: HubProps): Promise<Metadata> {
      const { locale } = await params;
      if (!hasPages(kind)) return {};
      const hub = (await getLandingUi(landingTextLocale(locale))).hubs[kind];
      return buildPageMetadata({ title: hub.metaTitle, description: hub.metaDescription });
    },
    async Page({ params }: HubProps) {
      const { locale } = await params;
      if (!hasPages(kind)) notFound();
      return (
        <LandingHub
          kind={kind}
          locale={knownLocale(locale)}
        />
      );
    },
  };
}

export function landingPageRoute(kind: LandingKind) {
  return {
    generateStaticParams: () => publishedLandingPages(kind).map(({ slug }) => ({ slug })),
    async generateMetadata({ params }: PageProps): Promise<Metadata> {
      const { locale, slug } = await params;
      const page = getPublishedLandingPage(kind, slug);
      if (!page) return {};
      const content = await getLandingContent(page, landingTextLocale(locale, page));
      return buildPageMetadata({ title: content.metaTitle, description: content.metaDescription });
    },
    async Page({ params }: PageProps) {
      const { locale, slug } = await params;
      const page = getPublishedLandingPage(kind, slug);
      if (!page) notFound();
      return (
        <LandingPage
          page={page}
          locale={knownLocale(locale)}
        />
      );
    },
  };
}

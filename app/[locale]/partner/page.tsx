import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getTranslations } from 'next-intl/server';
import { redirect } from '@/i18n/routing';
import { PARTNER_LOCALES } from '@/data/partners';
import { isPartnerTermsPublished, partnersTextLocale } from '@/lib/partners/content';
import { getPartnerKit } from '@/lib/partners/kit';
import PartnerCabinet from '@/components/PartnerCabinet/PartnerCabinet';
import SignInGate from '@/components/PartnerCabinet/SignInGate';

type Props = { params: Promise<{ locale: string }> };

// The partner cabinet: the signed-in account becomes a partner with one click and sees its code, share
// link, customers, earnings, wallet and payouts. Its own route, so it works whether /partners is
// published or not. The creative kit's texts are read here, on the server (lib/partners/kit.ts). Written in the partner page's languages (data/partners.ts): another locale opens
// the English cabinet.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: partnersTextLocale(locale), namespace: 'PartnerCabinet' });
  return { title: t('metaTitle'), robots: { index: false, follow: false } };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  const textLocale = partnersTextLocale(locale);
  if (!PARTNER_LOCALES.some((l) => l === locale)) return redirect({ href: '/partner', locale: textLocale });
  // The profile's guard (app/[locale]/profile/layout.tsx): nothing is read without the access_token cookie.
  const signedIn = Boolean((await cookies()).get('access_token')?.value);
  // The join note links to the program's terms, or to /partners while the terms are not published.
  const termsHref = isPartnerTermsPublished() ? '/partners/terms' : '/partners';
  return signedIn ? (
    <PartnerCabinet
      kit={getPartnerKit(textLocale)}
      termsHref={termsHref}
    />
  ) : (
    <SignInGate />
  );
}

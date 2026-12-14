import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirect } from '@/i18n/routing';
import { buildPageMetadata } from '@/lib/metadata';
import { partnerDisplayName } from '@/lib/partners/public';
import { shareCode } from '@/lib/partners/share';
import InvitePage from '@/components/InvitePage/InvitePage';

type Props = { params: Promise<{ locale: string; code: string }> };

// A partner's share link (lib/partners/share.ts). Every code of the right form gets the page, known
// or not, and an unknown code renders exactly as a partner without a display name (lib/partners/public.ts);
// anything else goes to the download page. Never indexed: one page per code.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Invite');
  return {
    ...(await buildPageMetadata({ title: t('metaTitle'), description: t('metaDescription') })),
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: Props) {
  const { locale, code: raw } = await params;
  const code = shareCode(raw);
  if (!code) return redirect({ href: '/download', locale });
  return (
    <InvitePage
      code={code}
      displayName={await partnerDisplayName(code)}
    />
  );
}

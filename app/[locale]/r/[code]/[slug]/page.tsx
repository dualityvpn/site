import type { Metadata } from 'next';
import { redirect } from '@/i18n/routing';
import { partnerDisplayName } from '@/lib/partners/public';
import { shareCode, shareSlug } from '@/lib/partners/share';
import InvitePage from '@/components/InvitePage/InvitePage';
import { generateMetadata as shareMetadata } from '../page';

type Props = { params: Promise<{ locale: string; code: string; slug: string }> };

// A partner's tracked link of one placement (a video, a post): the share page of the code, whose links carry
// the slug and whose visit is counted for the link in the cabinet. The page does not ask whether the link
// exists: an unknown slug renders exactly as a known one. A slug not of a slug's form goes to /r/<CODE>.
export async function generateMetadata(): Promise<Metadata> {
  return shareMetadata();
}

export default async function Page({ params }: Props) {
  const { locale, code: rawCode, slug: rawSlug } = await params;
  const code = shareCode(rawCode);
  if (!code) return redirect({ href: '/download', locale });
  const slug = shareSlug(rawSlug);
  if (!slug) return redirect({ href: `/r/${code}`, locale });
  return (
    <InvitePage
      code={code}
      slug={slug}
      displayName={await partnerDisplayName(code)}
    />
  );
}

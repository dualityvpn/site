import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { buildPageMetadata } from '@/lib/metadata';
import { getSiteDocument, inLocale } from '@/lib/documents/getDocument';
import { isPartnerTermsPublished, partnersTextLocale } from '@/lib/partners/content';
import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';
import { CompanyBaseInfo } from '@/components/CompanyBaseInfo/CompanyBaseInfo';
import { DescriptionList } from '@/components/DescriptionList/DescriptionList';
// Laid out as the Terms of Service: one stylesheet for both.
import styles from '@/app/[locale]/tos/page.module.scss';

type Props = { params: Promise<{ locale: string }> };

// The partner program terms, a site document (content/documents/partner-terms.json) in the
// languages of the partner page. 404 until the document is there with every term filled in
// (lib/partners/content.ts).
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isPartnerTermsPublished()) return {};
  const terms = getSiteDocument('partner-terms');
  const textLocale = partnersTextLocale(locale);
  const title = inLocale(terms.title, textLocale);
  return buildPageMetadata({ title, description: terms.description ? inLocale(terms.description, textLocale) : title });
}

export default async function PartnerTerms({ params }: Props) {
  const { locale } = await params;
  const known = routing.locales.find((l) => l === locale);
  if (!known || !isPartnerTermsPublished()) notFound();
  const terms = getSiteDocument('partner-terms');
  const textLocale = partnersTextLocale(known);

  return (
    <section
      className={styles.legal}
      lang={textLocale}
    >
      <TitleBlurredText
        text={inLocale(terms.title, textLocale)}
        startIndex={1}
        maxBlur={10}
        easing={'cubic'}
        size={'small'}
        className={styles.header}
      />
      <CompanyBaseInfo lines={terms.header} />

      <DescriptionList items={inLocale(terms.items, textLocale)} />

      {terms.footer && <p className={styles.footer}>{inLocale(terms.footer, textLocale)}</p>}
    </section>
  );
}

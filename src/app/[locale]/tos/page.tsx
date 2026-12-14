import styles from './page.module.scss';
import { DescriptionList } from '@/components/DescriptionList/DescriptionList';
import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';
import { CompanyBaseInfo } from '@/components/CompanyBaseInfo/CompanyBaseInfo';
import { getLocale } from 'next-intl/server';
import { getPageMetadata } from '@/lib/metadata';
import { getSiteDocument, inLocale } from '@/lib/documents/getDocument';

export const generateMetadata = () => getPageMetadata('tos');

export default async function TermsOfService() {
  const locale = await getLocale();
  const terms = getSiteDocument('terms');

  return (
    <section className={styles.legal}>
      <TitleBlurredText
        text={inLocale(terms.title, locale)}
        startIndex={1}
        maxBlur={10}
        easing={'cubic'}
        size={'small'}
        className={styles.header}
      />
      <CompanyBaseInfo lines={terms.header} />

      <DescriptionList items={inLocale(terms.items, locale)} />

      {terms.footer && <p className={styles.footer}>{inLocale(terms.footer, locale)}</p>}
    </section>
  );
}

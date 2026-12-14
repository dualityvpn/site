import styles from './page.module.scss';
import { DescriptionList } from '@/components/DescriptionList/DescriptionList';
import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';
import { CompanyBaseInfo } from '@/components/CompanyBaseInfo/CompanyBaseInfo';
import { getLocale } from 'next-intl/server';
import { getPageMetadata } from '@/lib/metadata';
import { getSiteDocument, inLocale } from '@/lib/documents/getDocument';

export const generateMetadata = () => getPageMetadata('privacy');

export default async function PrivacyPolicy() {
  const locale = await getLocale();
  const privacy = getSiteDocument('privacy');

  return (
    <section className={styles.legal}>
      <TitleBlurredText
        text={inLocale(privacy.title, locale)}
        startIndex={1}
        maxBlur={10}
        easing={'cubic'}
        size={'small'}
        className={styles.header}
      />
      <CompanyBaseInfo lines={privacy.header} />

      <DescriptionList items={inLocale(privacy.items, locale)} />
    </section>
  );
}

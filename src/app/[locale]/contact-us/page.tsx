import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';
import ContactUsForm from '@/components/ContactUsForm/ContactUsForm';
import styles from './page.module.scss';
import clsx from 'clsx';
import { Link } from '@/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { getPageMetadata } from '@/lib/metadata';

export const generateMetadata = () => getPageMetadata('contactUs');

export default async function ContactUs() {
  const t = await getTranslations('ContactPage');

  return (
    <>
      <TitleBlurredText
        text={t('title')}
        startIndex={1}
        maxBlur={10}
        easing={'cubic'}
        size={'small'}
      />

      <section className={styles.grid}>
        <div className={styles.textBlock}>
          <h4 className={styles.header}>{t('header')}</h4>
          <p className={clsx(styles.grayText, styles.withMargin)}>
            {t('description')}
          </p>
          <p className={styles.grayText}>{t('abuseNote')}</p>
          <Link
            href={'/abuse'}
            className={styles.link}
          >
            {t('abuseLink')}
          </Link>
          <p className={styles.grayText}>
            {t('abuseWarning')}
          </p>
        </div>
        <ContactUsForm />
      </section>
    </>
  );
}

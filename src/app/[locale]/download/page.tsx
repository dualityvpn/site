import ThreeSimpleStepsToUsingDuality from '../sections/three-simple-steps-to-using-duality';
import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';
import SmartDownloadButton from '@/components/SmartDownloadButton/SmartDownloadButton';

import styles from './page.module.scss';
import { getLocale, getTranslations } from 'next-intl/server';
import { getDownloadPageJsonLd } from '@/lib/seo/schema';
import { getPageMetadata } from '@/lib/metadata';
import { DOWNLOAD_LINKS, TELEGRAM_BOT_URL, WINDOWS_ZIP_SHA256_URL } from '@/lib/config/config';
import Button from '@/ui/Button/Button';
import { PLATFORM_LIST_PARAMS, storeLinks } from '@/lib/download/store-links';
import { getPostLocales } from '@/lib/blog/getPostBySlug';
import { Link } from '@/i18n/routing';
import { isRouterGuidePublished } from '@/lib/router/content';

export const generateMetadata = () => getPageMetadata('download');

/** The blog post that announces the Windows beta: linked from the Windows note in the locales it is written in. */
const WINDOWS_BETA_POST = 'duality-vpn-for-windows-beta';

export default async function Download() {
  const t = await getTranslations('Download');
  const locale = await getLocale();
  const jsonLd = getDownloadPageJsonLd(locale);
  const stores = storeLinks('download');
  const hasWindowsPost = getPostLocales(WINDOWS_BETA_POST).some((postLocale) => postLocale === locale);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TitleBlurredText
        text={'duality.vpn'}
        startIndex={1}
        maxBlur={10}
        easing={'cubic'}
        isHeading={false}
      />
      <section className={styles.downloadSection}>
        <div className={styles.downloadRow}>
          <div className={styles.downloadCopy}>
            <h1 className={styles.downloadTitle}>{t('Smart.lead', PLATFORM_LIST_PARAMS)}</h1>
            {locale === 'ru' && TELEGRAM_BOT_URL && (
              <a href={TELEGRAM_BOT_URL}>
                <Button
                  theme="white"
                  size="small"
                >
                  {t('Smart.telegram')}
                </Button>
              </a>
            )}
          </div>
          <div className={styles.downloadButtonCell}>
            <SmartDownloadButton
              placement="download"
              className={styles.buttonWrapper}
              withRouterGuide={isRouterGuidePublished()}
            />
          </div>
        </div>
        {/* Plain links: every store is reachable without the platform-detecting button */}
        {stores.length > 0 && (
          <ul className={styles.storeLinks}>
            {stores.map(({ href, label }) => (
              <li key={label}>
                <a href={href}>{t(label)}</a>
              </li>
            ))}
          </ul>
        )}
        {DOWNLOAD_LINKS.androidApk && (
          <p className={styles.note}>
            {t('Smart.apkNote')} <a href={DOWNLOAD_LINKS.androidApk}>{t('Smart.android')}</a>
          </p>
        )}
        {DOWNLOAD_LINKS.windows && (
          <p className={styles.note}>
            {t('Smart.windowsNote')}
            <span className={styles.noteLinks}>
              <a href={WINDOWS_ZIP_SHA256_URL}>{t('Smart.windowsChecksum')}</a>
              {hasWindowsPost && <Link href={`/blog/${WINDOWS_BETA_POST}`}>{t('Smart.windowsPost')}</Link>}
            </span>
          </p>
        )}
      </section>
      <ThreeSimpleStepsToUsingDuality />
    </>
  );
}

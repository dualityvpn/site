import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import { Link } from '@/i18n/routing';
import { DOWNLOAD_LINKS, WINDOWS_ZIP_SHA256_URL } from '@/lib/config/config';
import { storeLinks } from '@/lib/download/store-links';
import { getPostLocales } from '@/lib/blog/getPostBySlug';
import { isRouterGuidePublished } from '@/lib/router/content';
import bento from '@/styles/bento.module.scss';
import styles from '../page.module.scss';

/** The blog post that announces the Windows beta: linked from the Windows note in the locales it is written in. */
const WINDOWS_BETA_POST = 'duality-vpn-for-windows-beta';

/**
 * Every place the app is downloaded from as plain links (reachable without the platform
 * detection), the router guide, and the notes on the APK and on the Windows beta.
 */
const MoreWaysSection = () => {
  const t = useTranslations('Download');
  const locale = useLocale();
  const stores = storeLinks('download');
  const hasWindowsPost = getPostLocales(WINDOWS_BETA_POST).some((postLocale) => postLocale === locale);

  return (
    <Card
      theme="white"
      className={clsx(bento.card, bento.outlined, bento.span12, styles.moreWays)}
    >
      <h2 className={bento.cardTitle}>{t('moreWays')}</h2>
      <ul className={bento.pillLinks}>
        {stores.map(({ href, label }) => (
          <li key={label}>
            <a
              href={href}
              className={bento.pillLink}
            >
              {t(label)}
            </a>
          </li>
        ))}
        {isRouterGuidePublished() && (
          <li>
            <Link
              href="/router"
              className={bento.pillLink}
            >
              {t('Smart.router')}
            </Link>
          </li>
        )}
      </ul>
      <div className={styles.notes}>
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
      </div>
    </Card>
  );
};

export default MoreWaysSection;

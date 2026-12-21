import clsx from 'clsx';
import PlatformsSection from './sections/platforms';
import DownloadAsideSection from './sections/aside';
import MoreWaysSection from './sections/more-ways';
import StepsSection from './sections/steps';
import OpenSourceSection from '../sections/open-source';
import { getLocale, getTranslations } from 'next-intl/server';
import { getDownloadPageJsonLd } from '@/lib/seo/schema';
import { getPageMetadata } from '@/lib/metadata';
import { TELEGRAM_BOT_URL } from '@/lib/config/config';
import { buttonClassName } from '@/ui/Button/Button';
import bento from '@/styles/bento.module.scss';
import styles from './page.module.scss';

export const generateMetadata = () => getPageMetadata('download');

export default async function Download() {
  const t = await getTranslations('Download');
  const locale = await getLocale();
  return (
    <div className={clsx(bento.bento, styles.page)}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getDownloadPageJsonLd(locale)) }}
      />
      <PlatformsSection
        aside={<DownloadAsideSection />}
        extra={
          locale === 'ru' &&
          TELEGRAM_BOT_URL && (
            <a
              href={TELEGRAM_BOT_URL}
              className={buttonClassName({ theme: 'white', className: clsx(bento.action, styles.telegram) })}
            >
              {t('Smart.telegram')}
            </a>
          )
        }
      />
      <MoreWaysSection />
      <StepsSection />
      <OpenSourceSection className={clsx(bento.span12, styles.openSource)} />
    </div>
  );
}

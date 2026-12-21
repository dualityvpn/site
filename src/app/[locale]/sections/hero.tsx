import Image from 'next/image';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import ButtonLink from '@/ui/Button/ButtonLink';
import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';
import { Link } from '@/i18n/routing';
import { SITE_FACTS } from '@/lib/config/site-facts';
import { PLATFORM_LIST_PARAMS, storeLinksFor } from '@/lib/download/store-links';
import { countryFlag } from '@/data/server-locations';
import bento from '@/styles/bento.module.scss';
import styles from './home.module.scss';

/** The country of the "Connected" chip: one of the server locations. */
const CONNECTED_COUNTRY = 'NL';

/**
 * The first row of the home page: the wordmark, the page's heading and the store buttons on the
 * left, the app in a hand with floating chips on the right.
 */
const HeroSection = () => {
  const t = useTranslations('Home.Hero');
  const tDownload = useTranslations('Download');
  // The App Store (iPhone and Mac) and Google Play; a store without a configured link is left out.
  const stores = [storeLinksFor('ios', 'home')[0], storeLinksFor('android', 'home')[0]].filter(
    (store) => store !== undefined,
  );

  return (
    <>
      <Card
        theme="gray"
        className={clsx(bento.card, bento.span7, styles.heroIntro)}
      >
        <Image
          src="/assets/images/sections/hide/map.png"
          alt=""
          width={1301}
          height={640}
          sizes="620px"
          className={styles.heroMap}
        />
        <div className={styles.heroCopy}>
          <TitleBlurredText
            text={'duality.vpn'}
            startIndex={1}
            maxBlur={10}
            easing={'cubic'}
            size="medium"
            className={styles.wordmark}
            isHeading={false}
          />
          <h1 className={styles.heroTitle}>{t('heading')}</h1>
          <p className={styles.heroLead}>{t('lead')}</p>
        </div>
        <div className={bento.actions}>
          {stores.map((store, i) => (
            <ButtonLink
              key={store.label}
              href={store.href}
              theme={i === 0 ? 'black' : 'white'}
              className={clsx(bento.action, i > 0 && bento.borderless)}
            >
              {tDownload(store.label)}
            </ButtonLink>
          ))}
          <Link
            href="/download"
            className={styles.storesHint}
          >
            {t('otherPlatforms', PLATFORM_LIST_PARAMS)}
          </Link>
        </div>
      </Card>

      <Card
        theme="black"
        className={clsx(bento.card, bento.span5, styles.heroVisual)}
      >
        <Image
          src="/assets/images/sections/hero/main.png"
          alt={t('imageAlt')}
          width={736}
          height={752}
          priority
          fetchPriority="high"
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 460px, 460px"
          className={styles.heroPhone}
        />
        <span className={clsx(bento.chip, styles.chipConnected)}>
          <span aria-hidden="true">{countryFlag(CONNECTED_COUNTRY)}</span>
          {t('connected')}
        </span>
        <span className={clsx(bento.chip, styles.chipNoLogs)}>{t('noLogs')}</span>
        <p className={clsx(bento.statCard, styles.statPlace)}>
          <span className={bento.statValue}>{t('users', { users: SITE_FACTS.users })}</span>
          <span className={bento.statLabel}>{t('usersLabel')}</span>
        </p>
      </Card>
    </>
  );
};

export default HeroSection;

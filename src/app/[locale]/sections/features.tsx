import Image from 'next/image';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import ButtonLink from '@/ui/Button/ButtonLink';
import { SERVER_LOCATIONS, countryFlag } from '@/data/server-locations';
import { SITE_FACTS } from '@/lib/config/site-facts';
import bento from '@/styles/bento.module.scss';
import styles from './home.module.scss';

/** The server location the flags highlight (the black pill). */
const HIGHLIGHTED_LOCATION = 'united-states';

/** The features row of the home page: no browsing logs, the server countries, country routing. */
const FeaturesSection = () => {
  const t = useTranslations('Home.Features');
  const tCountries = useTranslations('ServerPage.countries');

  return (
    <>
      <Card
        theme="white"
        className={clsx(bento.card, bento.outlined, bento.span4, styles.feature)}
      >
        <h3 className={bento.cardTitle}>{t('noLogs.title')}</h3>
        <p className={bento.cardText}>{t('noLogs.text')}</p>
        <Image
          src="/assets/images/sections/home/hand.png"
          alt=""
          width={400}
          height={795}
          sizes="200px"
          className={clsx(bento.peek, styles.handPeek)}
        />
      </Card>

      <Card
        theme="gray"
        className={clsx(bento.card, bento.span4, styles.feature)}
      >
        <h3 className={bento.cardTitle}>{t('servers.title', { count: SITE_FACTS.serverCountries })}</h3>
        <p className={bento.cardText}>{t('servers.text')}</p>
        <ul className={styles.flags}>
          {SERVER_LOCATIONS.map((loc) => (
            <li
              key={loc.slug}
              className={clsx(styles.flag, loc.slug === HIGHLIGHTED_LOCATION && styles.flagHighlighted)}
            >
              <span aria-hidden="true">{countryFlag(loc.iso2)}</span> {tCountries(`${loc.slug}.name`)}
            </li>
          ))}
        </ul>
      </Card>

      <Card
        theme="black"
        className={clsx(bento.card, bento.span4, styles.feature, styles.routing)}
      >
        <h3 className={bento.cardTitle}>{t('routing.title')}</h3>
        <p className={clsx(bento.cardText, bento.onBlack)}>{t('routing.text')}</p>
        <Image
          src="/assets/routing/Body.png"
          alt={t('routing.imageAlt')}
          width={415}
          height={871}
          sizes="190px"
          className={clsx(bento.peek, styles.routingPhone)}
        />
        <ButtonLink
          href="/routing"
          theme="white"
          className={styles.routingLink}
        >
          {t('routing.cta')}
        </ButtonLink>
      </Card>
    </>
  );
};

export default FeaturesSection;

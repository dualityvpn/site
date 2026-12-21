import Image from 'next/image';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import ButtonLink from '@/ui/Button/ButtonLink';
import { countryFlag } from '@/data/server-locations';
import bento from '@/styles/bento.module.scss';
import { EXAMPLE_COUNTRIES, regionName } from './content';
import styles from '../page.module.scss';

/** The first card: the page's heading and its buttons, a routing rule in the app between two hands. */
const RoutingHeroSection = () => {
  const t = useTranslations('RoutingPage');
  const locale = useLocale();

  return (
    <Card
      theme="gray"
      className={clsx(bento.card, bento.span12, styles.hero)}
    >
      <div className={styles.heroCopy}>
        <h1 className={styles.heroTitle}>{t('hero.heading')}</h1>
        <p className={styles.heroLead}>{t('hero.body')}</p>
        <div className={bento.actions}>
          <ButtonLink
            href="/pricing"
            theme="black"
            className={bento.action}
          >
            {t('final.cta')}
          </ButtonLink>
          <ButtonLink
            href="/download"
            theme="white"
            className={clsx(bento.action, bento.borderless)}
          >
            {t('hero.cta')}
          </ButtonLink>
        </div>
      </div>
      <div className={styles.heroArt}>
        <Image
          src="/assets/images/sections/routing/two-hands.png"
          alt=""
          width={700}
          height={587}
          sizes="(max-width: 768px) 100vw, 640px"
          className={clsx(bento.peek, styles.heroHands)}
        />
        <Image
          src="/assets/routing/Body.png"
          alt={t('hero.imageAlt')}
          width={415}
          height={871}
          priority
          fetchPriority="high"
          sizes="230px"
          className={styles.heroPhone}
        />
        {/* The rule the phone shows, in words: an illustration, the text above says it all. */}
        <div aria-hidden="true">
          <span className={clsx(bento.chip, styles.chipBank)}>{t('hero.chips.bank')}</span>
          <span className={clsx(bento.chip, bento.chipDark, styles.chipVpn)}>{t('hero.chips.vpn')}</span>
          <span className={clsx(bento.chip, styles.chipCountry)}>
            {countryFlag(EXAMPLE_COUNTRIES.home)}{' '}
            {t('hero.chips.country', { country: regionName(locale, EXAMPLE_COUNTRIES.home) })}
          </span>
        </div>
      </div>
    </Card>
  );
};

export default RoutingHeroSection;

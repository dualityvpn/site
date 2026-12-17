'use client';

import styles from './Footer.module.scss';
import shared from '@/styles/shared.module.scss';
import clsx from 'clsx';
import FooterLink from '@/components/Footer/FooterLink';
import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';
import LanguageSelector from '@/components/LanguageSelector/LanguageSelector';
import { useLocale, useTranslations } from 'next-intl';
import { TELEGRAM_BOT_URL } from '@/lib/config/config';
import { DNS_LEAK_TEST_ENABLED, DNS_LEAK_TEST_PATH, IP_LEAK_TEST_PATH, WHAT_IS_MY_IP_PATH } from '@/data/tools';
import type { LandingKind } from '@/data/landing-pages';
import type { LandingLink } from '@/lib/landing/content';
import { canonicalLocale } from '@/i18n/page-text-locales';

type Props = {
  /** The hubs of the landing pages that have pages: none without the private assets (lib/landing/content.ts). */
  landingHubs: readonly LandingKind[];
  /** /partners is published (lib/partners/content.ts): the footer links to it. */
  partners: boolean;
  /** /business is published (lib/business/content.ts): the footer links to it. */
  business: boolean;
  /** The landing page the texts of this locale feature (featuredLanding in lib/landing/content.ts), if any. */
  featuredLanding?: LandingLink;
};

const Footer = ({ landingHubs, partners, business, featuredLanding }: Props) => {
  const t = useTranslations('Footer');
  const locale = useLocale();
  const hasHub = (kind: LandingKind) => landingHubs.includes(kind);
  // A page written in fewer languages (page-text-locales) is linked in the language it is written in,
  // not as its copy under this locale that shows the English text.
  const textLocale = (path: string) => canonicalLocale(locale, path);

  return (
    <footer className={styles.footer}>
      <TitleBlurredText
        text={'duality.vpn'}
        startIndex={1}
        maxBlur={10}
        easing={'cubic'}
        className={styles.heroTitle}
        isHeading={false}
      />

      <div className={styles.flex}>
        <p className={styles.note}>{t('tagline')}</p>

        <div className={clsx(shared.flex, styles.links)}>
          <div className={clsx(shared.flex, shared.column, styles.linksContainer)}>
            <FooterLink href={'/'}>{t('home')}</FooterLink>
            <FooterLink href={'/download'}>{t('download')}</FooterLink>
            <FooterLink href={'/pricing'}>{t('pricing')}</FooterLink>
            <FooterLink href={'/servers'}>{t('servers')}</FooterLink>
            <FooterLink href={WHAT_IS_MY_IP_PATH}>{t('whatIsMyIp')}</FooterLink>
            {hasHub('vpn-for') && <FooterLink href={'/vpn-for'}>{t('vpnFor')}</FooterLink>}
            {hasHub('vpn-for-country') && <FooterLink href={'/vpn-for-country'}>{t('vpnForCountry')}</FooterLink>}
            {featuredLanding && <FooterLink href={featuredLanding.path}>{featuredLanding.label}</FooterLink>}
            {TELEGRAM_BOT_URL && <FooterLink href={TELEGRAM_BOT_URL}>{t('telegram')}</FooterLink>}
          </div>

          <div className={clsx(shared.flex, shared.column, styles.linksContainer)}>
            <FooterLink href={'/blog'}>{t('blog')}</FooterLink>
            {hasHub('not-working') && <FooterLink href={'/not-working'}>{t('notWorking')}</FooterLink>}
            <FooterLink href={'/contact-us'}>{t('contactUs')}</FooterLink>
            <FooterLink href={'/abuse'}>{t('abuse')}</FooterLink>
            <FooterLink href={IP_LEAK_TEST_PATH}>{t('ipLeakTest')}</FooterLink>
            {DNS_LEAK_TEST_ENABLED && <FooterLink href={DNS_LEAK_TEST_PATH}>{t('dnsLeakTest')}</FooterLink>}
            <FooterLink
              href={'/press'}
              locale={textLocale('/press')}
            >
              {t('press')}
            </FooterLink>
            {partners && (
              <FooterLink
                href={'/partners'}
                locale={textLocale('/partners')}
              >
                {t('partners')}
              </FooterLink>
            )}
            {business && (
              <FooterLink
                href={'/business'}
                locale={textLocale('/business')}
              >
                {t('business')}
              </FooterLink>
            )}
          </div>

          <div className={clsx(shared.flex, shared.column, styles.linksContainer)}>
            <FooterLink
              href={'/tos'}
              locale={textLocale('/tos')}
            >
              {t('tos')}
            </FooterLink>
            <FooterLink
              href={'/privacy'}
              locale={textLocale('/privacy')}
            >
              {t('privacy')}
            </FooterLink>
            <FooterLink
              href={'/white-paper'}
              locale={textLocale('/white-paper')}
            >
              {t('whitePaper')}
            </FooterLink>
            <LanguageSelector />
          </div>

          <p className={styles.mobileNote}>{t('tagline')}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

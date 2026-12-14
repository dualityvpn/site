'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { SubscriptionInfo } from '@/lib/types/telegram';
import ClientButtons from '@/components/ClientButtons/ClientButtons';
import { VPN_CLIENTS, type ClientPlatform } from '@/lib/telegram/vpn-clients';
import { getWebApp, openSitePage } from '@/lib/telegram/webapp';
import { detectPlatform } from '@/lib/utils/devices';
import screen from '@/styles/telegram-screen.module.scss';
import styles from './VpnClientGuide.module.scss';

const PLATFORMS: ClientPlatform[] = ['ios', 'android', 'macOs', 'windows'];

// Telegram's platform first, then the browser's.
function detectClientPlatform(): ClientPlatform {
  const tgPlatform = getWebApp()?.platform ?? '';
  if (tgPlatform === 'ios') return 'ios';
  if (tgPlatform.startsWith('android')) return 'android';
  if (tgPlatform === 'macos') return 'macOs';
  const browser = detectPlatform();
  return browser === 'other' ? 'windows' : browser;
}

type VpnClientGuideProps = {
  subscription: SubscriptionInfo;
};

export default function VpnClientGuide({ subscription }: VpnClientGuideProps) {
  const t = useTranslations('TelegramMiniApp.guide');
  const tDownload = useTranslations('Download');
  const locale = useLocale();
  const [platform, setPlatform] = useState<ClientPlatform>('ios');

  useEffect(() => setPlatform(detectClientPlatform()), []);

  const [install, connect] = t.raw(`platforms.${platform}.steps`) as string[];
  const steps = [install, t('addStep'), connect];
  const [primary, ...others] = VPN_CLIENTS;

  return (
    <section className={screen.section}>
      <h2 className={screen.sectionTitle}>{t('setupTitle')}</h2>
      <div
        className={styles.chips}
        role="tablist"
      >
        {PLATFORMS.map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={p === platform}
            className={styles.chip}
            onClick={() => setPlatform(p)}
          >
            {tDownload(p)}
          </button>
        ))}
      </div>

      <div
        className={styles.panel}
        role="tabpanel"
      >
        <ol className={styles.steps}>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>

        <h3 className={screen.sectionTitle}>{primary.name}</h3>
        <ClientButtons
          client={primary}
          platform={platform}
          subscription={subscription}
        />
        {platform === 'ios' && <p className={screen.hint}>{t('iosHappMissing')}</p>}

        {others.map((app) => (
          <div key={app.name}>
            <h3 className={screen.sectionTitle}>{t('otherApp', { app: app.name })}</h3>
            <ClientButtons
              client={app}
              platform={platform}
              subscription={subscription}
            />
          </div>
        ))}
      </div>

      <p className={screen.hint}>
        {t('officialApps')}{' '}
        <button
          type="button"
          className={screen.link}
          onClick={() => openSitePage(locale, '/download')}
        >
          {t('officialAppsLink')}
        </button>
      </p>
    </section>
  );
}

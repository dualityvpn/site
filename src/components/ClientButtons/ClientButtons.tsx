'use client';

import { useLocale, useTranslations } from 'next-intl';
import Button from '@/ui/Button/Button';
import type { SubscriptionInfo } from '@/lib/types/telegram';
import {
  bridgePath,
  clientLink,
  type ClientPlatform,
  type DownloadKind,
  type VpnClient,
} from '@/lib/telegram/vpn-clients';
import { openExternal, siteUrl } from '@/lib/telegram/webapp';
import screen from '@/styles/telegram-screen.module.scss';
import styles from './ClientButtons.module.scss';

type ClientButtonsProps = {
  client: VpnClient;
  platform: ClientPlatform;
  subscription: SubscriptionInfo;
};

// Store button texts from the download page.
const DOWNLOAD_LABEL_KEYS: Record<Exclude<DownloadKind, 'officialSite'>, string> = {
  appStore: 'Smart.macAppStore',
  googlePlay: 'Smart.googlePlay',
  apk: 'Smart.android',
};

// Official downloads of a VPN app and the button that adds the subscription to it.
export default function ClientButtons({ client, platform, subscription }: ClientButtonsProps) {
  const t = useTranslations('TelegramMiniApp.guide');
  const tDownload = useTranslations('Download');
  const locale = useLocale();

  return (
    <div className={styles.buttons}>
      {client.downloads[platform].map(({ kind, url }) => (
        <Button
          key={url}
          theme="white"
          className={screen.smallButton}
          onClick={() => openExternal(url)}
        >
          {kind === 'officialSite' ? t('downloadOfficialSite') : tDownload(DOWNLOAD_LABEL_KEYS[kind])}
        </Button>
      ))}
      <Button
        theme="black"
        className={screen.smallButton}
        onClick={() => openExternal(siteUrl(bridgePath(locale, clientLink(client, subscription))))}
      >
        {t('addTo', { app: client.name })}
      </Button>
    </div>
  );
}

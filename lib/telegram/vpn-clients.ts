// VPN apps that import the xray JSON subscription, with official download links.
import type { SubscriptionInfo } from '@/lib/types/telegram';
import { MINI_APP_ROUTES } from '@/lib/telegram/webapp';
import type { Platform } from '@/lib/utils/devices';

export type ClientPlatform = Exclude<Platform, 'other'>;
export type DownloadKind = 'appStore' | 'googlePlay' | 'apk' | 'officialSite';

export type VpnClient = {
  name: string;
  prefix: string;
  downloads: Record<ClientPlatform, Array<{ kind: DownloadKind; url: string }>>;
};

// Downloads: https://www.happ.su/main. happ://add/ as in 3x-ui and remnawave subscription pages.
const HAPP_SITE = 'https://www.happ.su/main';
const HAPP: VpnClient = {
  name: 'Happ',
  prefix: 'happ://add/',
  downloads: {
    ios: [{ kind: 'appStore', url: 'https://apps.apple.com/app/id6504287215' }],
    android: [
      { kind: 'googlePlay', url: 'https://play.google.com/store/apps/details?id=com.happproxy' },
      { kind: 'apk', url: 'https://github.com/Happ-proxy/happ-android/releases/latest/download/Happ.apk' },
    ],
    macOs: [{ kind: 'officialSite', url: HAPP_SITE }],
    windows: [{ kind: 'officialSite', url: HAPP_SITE }],
  },
};

// Docs: https://github.com/INCY-DEV/incy-docs (deep-links, full-xray-config). Downloads: https://incy.cc
const INCY_DESKTOP = 'https://github.com/INCY-DEV/incy-platforms/releases';
const INCY: VpnClient = {
  name: 'incy',
  prefix: 'incy://add/',
  downloads: {
    ios: [{ kind: 'appStore', url: 'https://apps.apple.com/app/id6756943388' }],
    android: [{ kind: 'googlePlay', url: 'https://play.google.com/store/apps/details?id=llc.itdev.incy' }],
    macOs: [{ kind: 'officialSite', url: INCY_DESKTOP }],
    windows: [{ kind: 'officialSite', url: INCY_DESKTOP }],
  },
};

export const VPN_CLIENTS: VpnClient[] = [HAPP, INCY];

export const clientLink = (client: VpnClient, sub: SubscriptionInfo) =>
  `${client.prefix}${sub.subscription_url_xray_json}`;

export function findClientByLink(link: string): VpnClient | undefined {
  return VPN_CLIENTS.find((c) => link.startsWith(c.prefix));
}

// Telegram's openLink takes only http(s): custom schemes go through our page; the link stays in the fragment.
export function bridgePath(locale: string, link: string): string {
  return `/${locale}${MINI_APP_ROUTES.open}#${new URLSearchParams({ link }).toString()}`;
}

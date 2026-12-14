// Client-side helpers around Telegram's Mini App object (window.Telegram.WebApp).
import type { TelegramWebApp } from '@/lib/types/telegram-web-app';
import { routing } from '@/i18n/routing';
import { MINI_APP_PATH } from '@/lib/config/config';
import { isTelegramDevMock } from '@/lib/telegram/dev-mock-loader';

export const TELEGRAM_WEB_APP_SCRIPT = 'https://telegram.org/js/telegram-web-app.js';

/** Screens of the Mini App, relative to the locale (for the i18n router). */
export const MINI_APP_ROUTES = {
  home: MINI_APP_PATH,
  plans: `${MINI_APP_PATH}/plans`,
  open: `${MINI_APP_PATH}/open`,
} as const;

export function getWebApp(): TelegramWebApp | null {
  if (typeof window === 'undefined') return null;
  return window.Telegram?.WebApp ?? null;
}

/** Opened by Telegram (the script found signed init data in the launch URL), or the dev mock. */
export function isInsideTelegram(app: TelegramWebApp | null): app is TelegramWebApp {
  return Boolean(app && (app.initData || isTelegramDevMock()));
}

/**
 * Site locale for Telegram's `language_code` ("ru", "pt-br", ...). A language the
 * site has no translation for gets the site's default locale, as everywhere else.
 */
export function localeFromLanguageCode(code: string | undefined): (typeof routing.locales)[number] {
  const base = (code ?? '').toLowerCase().split('-')[0];
  const match = routing.locales.find((l) => l === base);
  return match ?? routing.defaultLocale;
}

/** Absolute URL on this site, for links opened outside the Mini App. */
export function siteUrl(path: string): string {
  return new URL(path, window.location.origin).toString();
}

/**
 * Open a web page outside the Mini App (Telegram's in-app or external
 * browser). `t.me` links go through Telegram itself. Outside Telegram: a new tab.
 */
export function openExternal(url: string): void {
  const app = getWebApp();
  if (!isInsideTelegram(app)) {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  if (/^https:\/\/t\.me\//.test(url)) app.openTelegramLink(url);
  else app.openLink(url);
}

/**
 * Open a payment provider's page: inside the Mini App in Telegram's browser (openLink: the Mini App's own webview
 * may not open it), on the site in this tab.
 */
export function openPaymentPage(url: string): void {
  const app = getWebApp();
  if (isInsideTelegram(app)) app.openLink(url);
  else window.location.assign(url);
}

/** Open a page of this site (`/legal/tos`, `/download`, ...) in the given locale, outside the Mini App. */
export function openSitePage(locale: string, path: string): void {
  openExternal(siteUrl(`/${locale}${path}`));
}

export function haptic(type: 'error' | 'success' | 'warning'): void {
  getWebApp()?.HapticFeedback?.notificationOccurred(type);
}

'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';
import { getWebApp, isInsideTelegram, localeFromLanguageCode } from '@/lib/telegram/webapp';
import { isTelegramDevMock, loadDevMock } from '@/lib/telegram/dev-mock-loader';

type ScriptState = 'loading' | 'loaded' | 'failed';
export type WebAppState = 'loading' | 'outside' | 'ready';

// Waits for Telegram's script (or the dev mock), prepares the Mini App and follows Telegram's language.
export function useTelegramWebApp() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [script, setScript] = useState<ScriptState>('loading');
  const [state, setState] = useState<WebAppState>('loading');

  useEffect(() => {
    loadDevMock()?.then(({ installMockWebApp }) => {
      installMockWebApp(locale);
      setScript('loaded');
    });
  }, [locale]);

  useEffect(() => {
    document.body.classList.add('telegram-mode');
    return () => document.body.classList.remove('telegram-mode');
  }, []);

  useEffect(() => {
    if (script === 'loading') return;
    const app = getWebApp();
    if (script === 'failed' || !isInsideTelegram(app)) {
      setState('outside');
      return;
    }
    app.ready();
    app.expand();
    if (app.isVersionAtLeast('6.1')) {
      app.setHeaderColor?.('bg_color');
      app.setBackgroundColor?.('bg_color');
    }
    const wanted = localeFromLanguageCode(app.initDataUnsafe.user?.language_code);
    if (wanted !== locale) router.replace(pathname, { locale: wanted });
    else setState('ready');
  }, [script, locale, pathname, router]);

  return {
    state,
    devMock: isTelegramDevMock(),
    onScriptReady: () => setScript('loaded'),
    onScriptError: () => setScript('failed'),
  };
}

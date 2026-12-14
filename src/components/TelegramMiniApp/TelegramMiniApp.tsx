'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Script from 'next/script';
import { useTranslations } from 'next-intl';
import { telegramLoginApi, telegramLoginPayload } from '@/lib/api/telegram';
import { apiErrorStatus } from '@/lib/utils/api';
import type { Legal } from '@/lib/types/profile';
import { TELEGRAM_WEB_APP_SCRIPT } from '@/lib/telegram/webapp';
import { useTelegramWebApp } from '@/lib/hooks/useTelegramWebApp';
import TelegramScreenState from '@/components/TelegramScreenState/TelegramScreenState';
import TelegramOutside from '@/components/TelegramOutside/TelegramOutside';
import TelegramTerms from '@/components/TelegramTerms/TelegramTerms';
import screen from '@/styles/telegram-screen.module.scss';

type Status = 'starting' | 'terms' | 'ready' | 'invalid' | 'error';

type TelegramMiniAppProps = {
  children: React.ReactNode;
};

const allAccepted = (legal: Legal | undefined) =>
  Boolean(legal?.is_accepted_tos && legal.is_accepted_privacy_policy && legal.is_accepted_bandwidth_policy);

// Signs in with Telegram's init data, asks for the policies once, then shows the screen.
export default function TelegramMiniApp({ children }: TelegramMiniAppProps) {
  const t = useTranslations('TelegramMiniApp.common');
  const { state, devMock, onScriptReady, onScriptError } = useTelegramWebApp();
  const [status, setStatus] = useState<Status>('starting');

  const signIn = useCallback(async () => {
    setStatus('starting');
    try {
      const { legal } = await telegramLoginApi(telegramLoginPayload());
      setStatus(allAccepted(legal) ? 'ready' : 'terms');
    } catch (e) {
      // 403: stale init data; only a new launch from Telegram helps.
      setStatus(apiErrorStatus(e) === 403 ? 'invalid' : 'error');
    }
  }, []);

  const acceptPolicies = async () => {
    const { legal } = await telegramLoginApi(telegramLoginPayload(true));
    if (!allAccepted(legal)) throw new Error('Policies were not recorded');
    setStatus('ready');
  };

  useEffect(() => {
    if (state === 'ready') signIn();
  }, [state, signIn]);

  const screens: Record<Status, React.ReactNode> = {
    starting: <TelegramScreenState kind="loading" />,
    ready: children,
    terms: <TelegramTerms onAccept={acceptPolicies} />,
    invalid: (
      <TelegramScreenState
        kind="error"
        message={t('reopen')}
      />
    ),
    error: (
      <TelegramScreenState
        kind="error"
        onRetry={signIn}
      />
    ),
  };

  return (
    <>
      {!devMock && (
        <Script
          src={TELEGRAM_WEB_APP_SCRIPT}
          strategy="afterInteractive"
          onReady={onScriptReady}
          onError={onScriptError}
        />
      )}
      <div
        className={screen.root}
        data-telegram-mini-app=""
      >
        {state === 'outside' ? <TelegramOutside /> : screens[status]}
      </div>
    </>
  );
}

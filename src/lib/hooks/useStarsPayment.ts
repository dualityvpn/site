'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import { getSubscription } from '@/lib/api/telegram';
import { SUBSCRIPTION_QUERY_KEY, useStarsInvoice, useSubscriptionInfo } from '@/lib/hooks/useTelegramSubscription';
import { usePaymentPending } from '@/lib/hooks/usePaymentPending';
import { getWebApp, haptic } from '@/lib/telegram/webapp';
import type { TelegramInvoiceStatus } from '@/lib/types/telegram-web-app';

const GRANT_POLL_MS = 2000;
const GRANT_POLL_TRIES = 15;

type Phase = 'idle' | 'paying' | 'activating';
type Notice = { text: string; error: boolean } | null;

// Stars invoice for a product; after `paid`, polls until the webhook has granted the plan.
export function useStarsPayment(onGranted: () => void) {
  const t = useTranslations('TelegramMiniApp.plans');
  const tCommon = useTranslations('TelegramMiniApp.common');
  const qc = useQueryClient();
  const invoice = useStarsInvoice();
  const { data: sub } = useSubscriptionInfo();
  const { markPending } = usePaymentPending();
  const [phase, setPhase] = useState<Phase>('idle');
  const [notice, setNotice] = useState<Notice>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const waitForGrant = async (before: string | null) => {
    for (let i = 0; i < GRANT_POLL_TRIES && mounted.current; i++) {
      await new Promise((r) => setTimeout(r, GRANT_POLL_MS));
      const fresh = await qc.fetchQuery({ queryKey: SUBSCRIPTION_QUERY_KEY, queryFn: getSubscription, staleTime: 0 });
      if (fresh.plan.is_premium && fresh.plan.active_until && fresh.plan.active_until !== before) return true;
    }
    return false;
  };

  const onClosed = async (status: TelegramInvoiceStatus, before: string | null) => {
    if (status === 'cancelled' || status === 'failed') {
      setPhase('idle');
      if (status === 'failed') setNotice({ text: t('failed'), error: true });
      return;
    }
    markPending();
    if (status === 'pending') {
      setPhase('idle');
      setNotice({ text: t('pending'), error: false });
      return;
    }
    haptic('success');
    setPhase('activating');
    setNotice({ text: t('activating'), error: false });
    const granted = await waitForGrant(before);
    if (!mounted.current) return;
    setPhase('idle');
    if (granted) onGranted();
    else setNotice({ text: tCommon('paymentPending'), error: false });
  };

  const pay = async (productId: string) => {
    const app = getWebApp();
    if (!app || phase !== 'idle') return;
    setNotice(null);
    setPhase('paying');
    try {
      const result = await invoice.mutateAsync(productId);
      if (!result.ok || !result.invoice_link) {
        haptic('error');
        setNotice({ text: result.message || t('refused'), error: true });
        setPhase('idle');
        return;
      }
      const before = sub?.plan.is_premium ? sub.plan.active_until : null;
      app.openInvoice(result.invoice_link, (status) => onClosed(status, before));
    } catch {
      haptic('error');
      setNotice({ text: tCommon('error'), error: true });
      setPhase('idle');
    }
  };

  return { pay, phase, notice };
}

'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import { getPaymentMethods, startExternalPayment } from '@/app/actions/payment-methods';
import { openPaymentPage } from '@/lib/telegram/webapp';
import type { PaymentMethodOffer, PaymentMethodPrice } from '@/lib/types/payment';

/** The catalogue's payment methods outside the stores and Stripe, labels in the page's language. */
export function usePaymentMethods() {
  const locale = useLocale();
  return useQuery({
    queryKey: ['payment-methods', locale],
    queryFn: () => getPaymentMethods(locale),
    staleTime: 5 * 60_000,
  });
}

/** The method's price of a plan's subscription of `periodMonths`; undefined when the method does not sell it. */
export function methodPrice(
  method: PaymentMethodOffer,
  accessLevel: string,
  periodMonths: number,
): PaymentMethodPrice | undefined {
  return method.prices.find((p) => p.access_level === accessLevel && p.period_months === periodMonths);
}

/**
 * Paying with a method outside the stores: an available method opens its payment page (in the Mini App through
 * Telegram, openPaymentPage); one without a provider, or
 * one user-api refuses, gives `unavailable` (the method), which the page shows as a notice.
 */
export function useExternalPayment() {
  const [unavailable, setUnavailable] = useState<PaymentMethodOffer | null>(null);
  const start = useMutation({
    mutationFn: ({ method, productId }: { method: PaymentMethodOffer; productId: string }) =>
      startExternalPayment(method.method_id, productId),
    onSuccess: (url, { method }) => (url ? openPaymentPage(url) : setUnavailable(method)),
    onError: (_, { method }) => setUnavailable(method),
  });
  const pay = (method: PaymentMethodOffer, productId: string) =>
    method.available ? start.mutate({ method, productId }) : setUnavailable(method);
  return { pay, isPending: start.isPending, unavailable, close: () => setUnavailable(null) };
}

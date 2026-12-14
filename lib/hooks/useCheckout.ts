import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckoutSessionParams,
  createSubscriptionCheckout,
  fetchCheckoutDiscount,
  verifyCheckoutSession,
} from '@/lib/api/stripe';
import { useEffect } from 'react';

export function useSubscriptionCheckout() {
  return useMutation({
    mutationFn: (args: CheckoutSessionParams) => createSubscriptionCheckout(args),
    onSuccess: (url) => {
      window.location.href = url;
    },
    onError: (err) => {
      console.error(err);
      alert((err as Error).message || 'Checkout failed');
    },
  });
}

/**
 * The percent off the first payment the signed-in user's checkout gets, or null: what the plans
 * show. `enabled` false (no one signed in) or an unanswered request: null, the full prices.
 */
export function useCheckoutDiscount(enabled = true): number | null {
  const { data } = useQuery({
    queryKey: ['checkout', 'discount'],
    queryFn: fetchCheckoutDiscount,
    enabled,
    staleTime: 60_000,
    retry: false,
  });
  return enabled ? (data?.percent ?? null) : null;
}

export function useVerifyCheckoutSession(sessionId: string | null | undefined) {
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ['checkout', 'verify', sessionId],
    queryFn: () => verifyCheckoutSession(sessionId!),
    enabled: !!sessionId,
    retry: 1,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (query.status === 'success') {
      qc.invalidateQueries({ queryKey: ['profile'] });
      qc.invalidateQueries({ queryKey: ['session'] });
    }
  }, [query.status, qc]);

  return query;
}

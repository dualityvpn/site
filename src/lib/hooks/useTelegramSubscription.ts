'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createStarsInvoice,
  getStarsProducts,
  getSubscription,
  redeemCode,
  rotateSubscription,
} from '@/lib/api/telegram';
import type { SubscriptionInfo } from '@/lib/types/telegram';

export const SUBSCRIPTION_QUERY_KEY = ['telegram', 'subscription'] as const;

export function useSubscriptionInfo() {
  return useQuery({
    queryKey: SUBSCRIPTION_QUERY_KEY,
    queryFn: getSubscription,
    retry: 1,
  });
}

export function useStarsProducts() {
  return useQuery({
    queryKey: ['telegram', 'stars-products'],
    queryFn: getStarsProducts,
    staleTime: 5 * 60_000,
    retry: 1,
  });
}

export function useStarsInvoice() {
  return useMutation({ mutationFn: createStarsInvoice });
}

export function useRotateSubscription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: rotateSubscription,
    // The rotate answer is the subscription info plus revocation counts.
    onSuccess: (data) => qc.setQueryData<SubscriptionInfo>(SUBSCRIPTION_QUERY_KEY, data),
  });
}

export function useRedeemCode() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: redeemCode,
    // The plan (a voucher, written by the Adapty webhook) or the traffic (a referral) is read
    // again from the backend, not taken from the answer: the Mini App's subscription and the
    // account page's profile and limits (lib/hooks/useProfile).
    onSuccess: () =>
      Promise.all(
        [SUBSCRIPTION_QUERY_KEY, ['profile'], ['profile-limits']].map((queryKey) => qc.invalidateQueries({ queryKey })),
      ),
  });
}

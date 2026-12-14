'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';

const PAYMENT_PENDING_KEY = ['telegram', 'payment-pending'] as const;

// A Stars payment was made in this Mini App session and may not be granted yet.
export function usePaymentPending() {
  const qc = useQueryClient();
  const { data: pending } = useQuery({
    queryKey: PAYMENT_PENDING_KEY,
    queryFn: () => false,
    initialData: false,
    staleTime: Infinity,
    gcTime: Infinity,
  });
  return { pending, markPending: () => qc.setQueryData(PAYMENT_PENDING_KEY, true) };
}

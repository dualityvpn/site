import { useQuery } from '@tanstack/react-query';
import { fetchStripeProducts, StripeProduct } from '@/lib/api/stripe';

export function useProducts() {
  return useQuery<StripeProduct[]>({
    queryKey: ['stripe', 'products'],
    queryFn: fetchStripeProducts,
    staleTime: 60_000,
  });
}

export function useSubscriptions() {
  return useQuery<StripeProduct[]>({
    queryKey: ['stripe', 'products'],
    queryFn: fetchStripeProducts,
    staleTime: 60_000,
    select: (products) => products.filter((p) => p.metadata?.billingType === 'subscription'),
  });
}

'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { PricingCatalog } from '@/lib/pricing/catalog';

// Hands the canonical price list (read from duality-config on the server, in
// the locale layout) to client components, which cannot read it themselves.
const PricingContext = createContext<PricingCatalog | null>(null);

export function PricingProvider({ catalog, children }: { catalog: PricingCatalog; children: ReactNode }) {
  return <PricingContext.Provider value={catalog}>{children}</PricingContext.Provider>;
}

export function usePricing(): PricingCatalog {
  const catalog = useContext(PricingContext);
  if (!catalog) throw new Error('usePricing must be used inside <PricingProvider>');
  return catalog;
}

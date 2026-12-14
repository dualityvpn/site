'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  acceptPartnerTerms,
  archivePartnerLink,
  createPartnerLink,
  getPartnerKeys,
  getPartnerLinks,
  getPartnerOverview,
  requestPartnerPayout,
  setPartnerDisplayName,
  setPartnerWallet,
  signUpPartner,
} from '@/app/actions/partner';
import type { DisplayNameValues, LinkNameValues, PartnerResult, WalletValues } from '@/lib/types/partner';

const OVERVIEW_KEY = ['partner', 'overview'] as const;
const LINKS_KEY = ['partner', 'links'] as const;
const KEYS_KEY = ['partner', 'keys'] as const;

/** The cabinet's data: the overview, or user-api's refusal (16004: the account is no partner yet). */
export function usePartnerOverview() {
  return useQuery({ queryKey: OVERVIEW_KEY, queryFn: () => getPartnerOverview() });
}

/** A partner action; what it changes (the overview, or the links) is read again once it is done, whatever the answer. */
function usePartnerAction<V, T>(
  action: (values: V) => Promise<PartnerResult<T>>,
  changes: readonly string[] = OVERVIEW_KEY,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSettled: () => queryClient.invalidateQueries({ queryKey: changes }),
  });
}

export const usePartnerSignUp = () =>
  usePartnerAction((termsVersion: string | undefined) => signUpPartner(termsVersion));

export const useAcceptPartnerTerms = () => usePartnerAction((termsVersion: string) => acceptPartnerTerms(termsVersion));

export const useSetPartnerWallet = () => usePartnerAction((values: WalletValues) => setPartnerWallet(values));

export const useRequestPartnerPayout = () => usePartnerAction(() => requestPartnerPayout());

export const useSetPartnerDisplayName = () =>
  usePartnerAction((values: DisplayNameValues) => setPartnerDisplayName(values));

/** The tracked links and their counts. */
export function usePartnerLinks() {
  return useQuery({ queryKey: LINKS_KEY, queryFn: () => getPartnerLinks() });
}

export const useCreatePartnerLink = () =>
  usePartnerAction((values: LinkNameValues) => createPartnerLink(values), LINKS_KEY);

export const useArchivePartnerLink = () => usePartnerAction((slug: string) => archivePartnerLink(slug), LINKS_KEY);

/** The voucher keys an operator gave the partner. */
export function usePartnerKeys() {
  return useQuery({ queryKey: KEYS_KEY, queryFn: () => getPartnerKeys() });
}

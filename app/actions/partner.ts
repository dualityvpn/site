'use server';

import type { NextResponse } from 'next/server';
import type { ApiEnvelope } from '@/lib/types/api';
import {
  displayNameSchema,
  linkNameSchema,
  type LinkNameValues,
  type PartnerKeys,
  type PartnerLink,
  type PartnerLinks,
  walletSchema,
  type DisplayNameValues,
  type PartnerOverview,
  type PartnerResult,
  type PartnerSignUp,
  type PartnerTermsAccepted,
  type WalletValues,
} from '@/lib/types/partner';
import { apiErrorCode, apiErrorDetail } from '@/lib/utils/api';
import { proxyWithAccessToken } from '@/lib/utils/backend-proxy';

// The partner cabinet's calls to user-api (/v1/partner), as the signed-in account (the access_token
// cookie). The same use cases answer the customer bot's partner commands.

async function result<T>(response: Promise<NextResponse>): Promise<PartnerResult<T>> {
  const answer = await response;
  const body: unknown = await answer.json().catch(() => null);
  if (answer.ok) {
    return { ok: true, data: (body as ApiEnvelope<T>).data as T };
  }
  return { ok: false, status: answer.status, code: apiErrorCode(body), message: apiErrorDetail(body) };
}

/** The account's partner campaign, balance and payouts; 404 (16004) when the account is no partner. */
export async function getPartnerOverview(): Promise<PartnerResult<PartnerOverview>> {
  return result(proxyWithAccessToken('/partner'));
}

/**
 * Makes the account a partner with a code of its own; a partner already gets its code back. `termsVersion`: the
 * Partner Terms version the partner accepted (user-api refuses a new partner without the current one, 16018).
 */
export async function signUpPartner(termsVersion?: string): Promise<PartnerResult<PartnerSignUp>> {
  return result(
    proxyWithAccessToken('/partner/signup', {
      method: 'POST',
      body: { language_code: 'en', ...(termsVersion ? { terms_version: termsVersion } : {}) },
    }),
  );
}

/** A partner already accepts the current Partner Terms (one who signed up before them, or before a new version). */
export async function acceptPartnerTerms(termsVersion: string): Promise<PartnerResult<PartnerTermsAccepted>> {
  return result(proxyWithAccessToken('/partner/terms', { method: 'POST', body: { terms_version: termsVersion } }));
}

/** Sets the address for USDC on Polygon (PoS) payouts go to. */
export async function setPartnerWallet(values: WalletValues): Promise<PartnerResult<unknown>> {
  const parsed = walletSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, status: 422, code: undefined, message: undefined };
  }
  return result(proxyWithAccessToken('/partner/wallet', { method: 'PUT', body: { wallet: parsed.data.wallet } }));
}

/** Requests the payout of the whole available balance. */
export async function requestPartnerPayout(): Promise<PartnerResult<unknown>> {
  return result(proxyWithAccessToken('/partner/payout', { method: 'POST' }));
}

/** Sets the name the follower's page shows; an empty one clears it. */
export async function setPartnerDisplayName(values: DisplayNameValues): Promise<PartnerResult<unknown>> {
  const parsed = displayNameSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, status: 422, code: undefined, message: undefined };
  }
  const name = parsed.data.display_name;
  return result(proxyWithAccessToken('/partner/profile', { method: 'PUT', body: { display_name: name || null } }));
}

/** The partner's tracked links with their clicks, code entries and paying customers. */
export async function getPartnerLinks(): Promise<PartnerResult<PartnerLinks>> {
  return result(proxyWithAccessToken('/partner/links'));
}

/** The voucher keys an operator gave the partner to give away. */
export async function getPartnerKeys(): Promise<PartnerResult<PartnerKeys>> {
  return result(proxyWithAccessToken('/partner/keys'));
}

/** Makes a tracked link for one placement, named by the partner. */
export async function createPartnerLink(values: LinkNameValues): Promise<PartnerResult<PartnerLink>> {
  const parsed = linkNameSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, status: 422, code: undefined, message: undefined };
  }
  return result(proxyWithAccessToken('/partner/links', { method: 'POST', body: { name: parsed.data.name } }));
}

/** Removes a tracked link from the list; what it counted stays in the code's totals. */
export async function archivePartnerLink(slug: string): Promise<PartnerResult<unknown>> {
  if (!/^[a-z0-9]{3,12}$/.test(slug)) {
    return { ok: false, status: 404, code: undefined, message: undefined };
  }
  return result(proxyWithAccessToken(`/partner/links/${slug}`, { method: 'DELETE' }));
}

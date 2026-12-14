// The partner cabinet (/partner) and user-api's /v1/partner endpoints (the backend's docs/PARTNERS.md,
// "The partner cabinet"). The partner is the signed-in account.
import { z } from 'zod';

/** An amount in USD as user-api sends it: a decimal string ("12.4", "0"); a number is read the same. */
export type UsdAmount = number | string;

/** Whether a payout can be requested now, and why not. */
export type PayoutState = 'requested' | 'no_wallet' | 'below_minimum' | 'available';

export type PayoutStatus = 'requested' | 'paid' | 'rejected';

export type PartnerCampaignStats = {
  campaign_id: string;
  /** Accounts that entered the code. */
  accounts_entered: number;
  /** Accounts that paid at least once. */
  paying_accounts: number;
  sales: number;
  refunds: number;
  net_revenue_usd: UsdAmount;
  /** The partner's share of every sale, less refunds. */
  share_usd: UsdAmount;
  /** The part of the share that can be paid out (its month ended payoutDelayDays ago). */
  payable_usd: UsdAmount;
};

/** One payment of a customer, or a refund of one; no account of the customer is in it. */
export type PartnerSaleView = {
  occurred_at: string;
  kind: 'sale' | 'refund';
  /** The customer's payment this is, 1 for the first; null for a payment without revenue. */
  payment_number: number | null;
  share_percent: number;
  share_usd: UsdAmount;
  net_revenue_usd: UsdAmount;
};

export type PartnerPayoutView = {
  uuid: string;
  amount_usd: UsdAmount;
  wallet: string;
  status: PayoutStatus;
  requested_at: string;
  due_by: string;
  decided_at: string | null;
  tx_hash: string | null;
  reason: string | null;
};

/** GET /v1/partner: the campaign over all time, the balance and what can be done now. */
export type PartnerOverview = {
  stats: PartnerCampaignStats;
  paid_usd: UsdAmount;
  requested_usd: UsdAmount;
  /** What can be requested now: payable, less paid and requested. */
  available_usd: UsdAmount;
  /** Earned, not payable yet. */
  pending_usd: UsdAmount;
  /** When the oldest share that is not payable yet becomes payable; null when none is pending. */
  next_payable_at: string | null;
  payout_state: PayoutState;
  /** The USDC (Polygon PoS) address payouts go to; null when none is set. */
  wallet: string | null;
  /**
   * The saved address is a USDT TRC-20 one from before payouts moved to USDC on Polygon (PoS): it is never
   * paid to, and `wallet` is null until a USDC address is set. Absent from a user-api without the move.
   */
  wallet_outdated?: boolean;
  minimum_payout_usd: number;
  payout_delay_days: number;
  payout_within_days: number;
  full_share_payments: number;
  full_share_percent: number;
  later_share_percent: number;
  code: string | null;
  share_link: string | null;
  /** The name the follower's page shows ("<name> recommends Duality VPN"); null: the page shows the code. */
  display_name: string | null;
  recent_sales: PartnerSaleView[];
  payouts: PartnerPayoutView[];
  /** The current Partner Terms version; null: none is asked. Absent from a user-api without the terms. */
  terms_version?: string | null;
  /** The account accepted `terms_version` (true when none is asked); false: the cabinet asks. */
  terms_accepted?: boolean;
};

/** POST /v1/partner/terms. */
export type PartnerTermsAccepted = {
  campaign_id: string;
  terms_version: string;
  accepted_at: string;
};

/** POST /v1/partner/signup. */
export type PartnerSignUp = {
  campaign_id: string;
  code: string | null;
  share_link: string | null;
  /** False: the account was a partner already. */
  created: boolean;
};

/**
 * An address for USDC on Polygon (PoS), an EVM address: `0x` and 40 hex digits. user-api also refuses the
 * zero address and a mixed-case address whose EIP-55 checksum does not match, and answers 16005.
 */
export const EVM_ADDRESS = /^0x[0-9a-fA-F]{40}$/;
const ZERO_ADDRESS = /^0x0{40}$/;

export const walletSchema = z.object({
  wallet: z
    .string()
    .trim()
    .regex(EVM_ADDRESS)
    .refine((wallet) => !ZERO_ADDRESS.test(wallet)),
});

/** Where a payout's transaction can be seen: Polygon for a 0x hash, Tron for a payout made before the move. */
export const transactionUrl = (txHash: string) =>
  txHash.startsWith('0x') ? `https://polygonscan.com/tx/${txHash}` : `https://tronscan.org/#/transaction/${txHash}`;

export type WalletValues = z.infer<typeof walletSchema>;

/**
 * A display name as user-api takes it: 2 to 32 letters, digits, spaces and . _ - ', inner spaces collapsed,
 * nothing that reads as a web address. Empty clears the name (the page shows the code).
 */
export const DISPLAY_NAME = /^[\p{L}\p{N} ._'-]{2,32}$/u;
const WEB_ADDRESS = /:\/\/|www\.|\.[\p{L}]{2,}/iu;

export const displayNameSchema = z.object({
  display_name: z
    .string()
    .transform((name) => name.trim().replace(/\s+/g, ' '))
    .refine((name) => name === '' || (DISPLAY_NAME.test(name) && !WEB_ADDRESS.test(name))),
});

export type DisplayNameValues = z.input<typeof displayNameSchema>;

/** A tracked link of one placement (GET /v1/partner/links), with what can be counted for it. */
export type PartnerLink = {
  slug: string;
  /** The partner's own name of the placement, e.g. "YouTube video 12 Dec". */
  name: string;
  /** The page to share: /r/<CODE>/<slug>. */
  url: string;
  /** The customer bot's start parameter of the link (<CODE>-<slug>). */
  start_param: string;
  created_at: string;
  /** Visits of the page, counted in the browser (a capped number per link and hour). */
  clicks: number;
  /** Accounts that entered the code through the link's Telegram button. */
  entries: number;
  /** Of those, accounts that are the partner's paying customers. */
  paying_accounts: number;
};

/** GET /v1/partner/links: the active links, newest first, and what no link can be credited with. */
export type PartnerLinks = {
  links: PartnerLink[];
  /** Code entries and paying customers of the code that came through no link (typed in the app, etc.). */
  unattributed: { entries: number; paying_accounts: number };
  max_links: number;
};

/** What became of a key an operator gave the partner. */
export type PartnerKeyStatus = 'active' | 'redeemed' | 'revoked';

/** A voucher key an operator gave the partner to give away (GET /v1/partner/keys); never who redeemed it. */
export type PartnerKey = {
  /** XXXX-XXXX-XXXX-XXXX. */
  key: string;
  product_id: string;
  /** The plan it gives ("basic", "premium"); null when the product left the catalogue. */
  access_level: string | null;
  /** The months it gives; null when the product left the catalogue. */
  period_months: number | null;
  status: PartnerKeyStatus;
  redeemed_at: string | null;
  given_at: string | null;
};

/** GET /v1/partner/keys: unused keys first, then redeemed ones (latest first), then revoked ones. */
export type PartnerKeys = { keys: PartnerKey[] };

/** A link's name as user-api takes it: 1 to 60 characters once trimmed. */
export const linkNameSchema = z.object({ name: z.string().trim().min(1).max(60) });

export type LinkNameValues = z.input<typeof linkNameSchema>;

/** user-api's partner error codes the cabinet answers to. */
export const PARTNER_ERROR = {
  /** The account's Telegram login belongs to another account's partner campaign. */
  otherAccount: 16003,
  notPartner: 16004,
  invalidWallet: 16005,
  payoutNotAvailable: 16006,
  /** A signup or an acceptance without the current Partner Terms version. */
  termsNotAccepted: 16018,
} as const;

/** What a partner server action answers: user-api's data, or its HTTP status and error code. */
export type PartnerResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; code: number | undefined; message: string | undefined };

// Server-only view of the canonical price list. Every price and every plan figure
// the copy states (data allowance, device limits) comes from here; this module is the ONLY reader
// of the `duality-config` catalogue (lib/i18n/app-strings.ts reads its app strings). The package
// reads its JSON via node:fs (so: server components and route handlers only — client components
// get the catalog through PricingProvider / usePricing()).
//
// Only the package reads the catalogue (wiki page Product-Catalogue): from the directory
// named by DUALITY_CONFIG_CATALOG (catalog/, synced from the private assets), or its example
// (stand-in prices) when the variable is unset or empty.
import { z } from 'zod';
import {
  catalogDir,
  exampleCatalogPath,
  plans,
  products,
  type FreePlan,
  type PlansDoc,
  type Product,
} from 'duality-config';

export type Tier = 'basic' | 'premium';
export type Period = 'month' | 'year';
export type PlanId = 'free' | Tier;

/**
 * The free plan's data allowance as the backend grants it: once at sign-up, then a recurring
 * amount every `freeRecurringDays` days. The ICU values of the messages that state it
 * (`Home.Plans`, `Home.FAQ`).
 */
export type FreeAllowanceValues = {
  /** Granted once at sign-up, in GB (plans.free.welcomeGb). */
  freeWelcomeGb: number;
  /** Granted again every period, in MB (plans.free.recurringMb). */
  freeRecurringMb: number;
  /** The period of the recurring grant, in days (plans.free.recurringTtlDays). */
  freeRecurringDays: number;
};

/**
 * The catalogue figures the plan copy states: the ICU values of the `Home.Plans` messages
 * (the free allowance and `{maxDevices}`), so no figure is written in messages.json.
 */
export type PlanCopyValues = FreeAllowanceValues & {
  /** Device limit of the plan (plans.<plan>.maxDevices). */
  maxDevices: number;
};

export type PricingCatalog = {
  /** USD subscription prices per tier and billing period. */
  subscriptions: Record<Tier, Record<Period, number>>;
  /** Values of the plan copy, per plan. */
  planCopy: Record<PlanId, PlanCopyValues>;
  /**
   * GB a follower gets for entering the code of a partner who signed up in the bot: the one-time
   * package `partners.codeBonusPackage` names. Undefined for a catalogue without it (before 8.0.0).
   */
  partnerCodeBonusGb: number | undefined;
  /**
   * What a follower gets for entering a partner's code: the days of Premium of
   * `partners.followerPremiumTrial` when the catalogue has it (user-api grants it once per account), else
   * the GB of `partnerCodeBonusGb`; undefined when it has neither.
   */
  partnerFollowerOffer: FollowerOffer | undefined;
  /** The partner program's terms (plans.json `partners`); undefined for a catalogue without them. */
  partnerTerms: PartnerTerms | undefined;
  /**
   * The version of the Partner Terms a partner accepts to get a code (`partners.termsVersion`, "1.0").
   * Undefined for a catalogue without it (before 8.3.0): the cabinet then asks for no acceptance.
   */
  partnerTermsVersion: string | undefined;
};

/** What a follower gets for entering a partner's code (`PricingCatalog.partnerFollowerOffer`). */
export type FollowerOffer = { kind: 'premiumTrial'; days: number } | { kind: 'traffic'; gb: number };

/** The terms of the partner program the site states: how a partner's share is counted and paid. */
export type PartnerTerms = {
  /** A follower is the partner's when the code was entered at most this many days before the first purchase. */
  attributionWindowDays: number;
  /** How many first payments of a customer are shared at fullSharePercent. */
  fullSharePayments: number;
  fullSharePercent: number;
  /** Percent of every later payment, renewals included. */
  laterSharePercent: number;
  minimumPayoutUsd: number;
  /** A payment's share is payable this many days after the end of its month. */
  payoutDelayDays: number;
  /** A payout request is paid within this many days. */
  payoutWithinDays: number;
};

// FreePlan types the allowance as numbers; the copy states each as a whole positive amount,
// which the type does not guarantee and the package does not check at run time.
const freeAllowanceSchema = z.object({
  welcomeGb: z.number().int().positive(),
  recurringMb: z.number().int().positive(),
  recurringTtlDays: z.number().int().positive(),
}) satisfies z.ZodType<Pick<FreePlan, 'welcomeGb' | 'recurringMb' | 'recurringTtlDays'>>;

// plans.json's partners block as far as the site reads it. Optional: duality-config requires
// codeBonusPackage from 8.0.0, and an older catalogue has no such field. The terms come in one piece
// (a catalogue from 7.0.0 has every one of them) or not at all.
const partnerTermsSchema = z.object({
  attributionWindowDays: z.number().int().positive(),
  fullSharePayments: z.number().int().nonnegative(),
  fullSharePercent: z.number().nonnegative(),
  laterSharePercent: z.number().nonnegative(),
  minimumPayoutUsd: z.number().nonnegative(),
  payoutDelayDays: z.number().int().nonnegative(),
  payoutWithinDays: z.number().int().positive(),
}) satisfies z.ZodType<PartnerTerms>;

const partnersSchema = z.object({
  partners: z
    .object({
      codeBonusPackage: z.string().min(1).optional(),
      // From assets v22: a partner's code gives this many days of Premium free, once per account.
      followerPremiumTrial: z.object({ days: z.number().int().positive() }).loose().optional(),
      // From assets v24: the Partner Terms version a partner accepts in the cabinet to get a code.
      termsVersion: z.string().min(1).optional(),
    })
    .loose()
    .optional(),
});

const PERIOD_BY_MONTHS: Record<number, Period> = { 1: 'month', 12: 'year' };

function subscriptionPrice(all: Product[], tier: Tier, period: Period): number {
  const match = all.find(
    (p) =>
      p.productType === 'subscription' && p.accessLevel === tier && PERIOD_BY_MONTHS[p.periodMonths ?? 0] === period,
  );
  if (!match) throw new Error(`duality-config has no ${tier} ${period} subscription`);
  return match.priceUSD;
}

/**
 * The catalogue directory in use, after the package has read the documents the site uses.
 * Called once when the server starts (instrumentation.ts) and when the build reads the
 * catalogue first, so a directory that lacks a document stops it there with the package's
 * CatalogNotFound, not on the first page that shows a price.
 */
export function requireCatalog(): string {
  const directory = catalogDir();
  products();
  plans();
  const example = directory === exampleCatalogPath() ? ' (the example of duality-config: stand-in prices)' : '';
  console.info(`Product catalogue: ${directory}${example}`);
  return directory;
}

function freeAllowance(free: FreePlan): FreeAllowanceValues {
  const { welcomeGb, recurringMb, recurringTtlDays } = freeAllowanceSchema.parse(free);
  return { freeWelcomeGb: welcomeGb, freeRecurringMb: recurringMb, freeRecurringDays: recurringTtlDays };
}

function planCopy(tiers: PlansDoc['plans']): Record<PlanId, PlanCopyValues> {
  const allowance = freeAllowance(tiers.free);
  const values = (plan: PlanId): PlanCopyValues => ({ ...allowance, maxDevices: tiers[plan].maxDevices });
  return { free: values('free'), basic: values('basic'), premium: values('premium') };
}

/** The GB of the one-time package `partners.codeBonusPackage` names; undefined when there is none. */
function partnerCodeBonusGb(all: Product[], doc: unknown): number | undefined {
  const packageId = partnersSchema.parse(doc).partners?.codeBonusPackage;
  const product = all.find((p) => p.internalPackageId === packageId && p.productType !== 'subscription');
  return product?.gbLimit ?? undefined;
}

/** What a follower gets: the Premium trial when the catalogue has one, else the code's GB. */
function partnerFollowerOffer(doc: unknown, codeBonusGb: number | undefined): FollowerOffer | undefined {
  const trial = partnersSchema.parse(doc).partners?.followerPremiumTrial;
  if (trial) return { kind: 'premiumTrial', days: trial.days };
  return codeBonusGb === undefined ? undefined : { kind: 'traffic', gb: codeBonusGb };
}

/** The partner terms of the catalogue; undefined when it has no partners block or an incomplete one. */
function partnerTerms(doc: unknown): PartnerTerms | undefined {
  const parsed = partnerTermsSchema.safeParse(partnersSchema.parse(doc).partners);
  return parsed.success ? parsed.data : undefined;
}

let cached: PricingCatalog | undefined;

export function getPricingCatalog(): PricingCatalog {
  if (cached) return cached;
  requireCatalog();
  const all = products();
  const tiers = plans().plans;
  const tierPrices = (tier: Tier) => ({
    month: subscriptionPrice(all, tier, 'month'),
    year: subscriptionPrice(all, tier, 'year'),
  });

  const codeBonusGb = partnerCodeBonusGb(all, plans());
  cached = {
    subscriptions: { basic: tierPrices('basic'), premium: tierPrices('premium') },
    planCopy: planCopy(tiers),
    partnerCodeBonusGb: codeBonusGb,
    partnerFollowerOffer: partnerFollowerOffer(plans(), codeBonusGb),
    partnerTerms: partnerTerms(plans()),
    partnerTermsVersion: partnersSchema.parse(plans()).partners?.termsVersion,
  };
  return cached;
}

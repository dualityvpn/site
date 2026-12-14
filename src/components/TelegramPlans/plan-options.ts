import { billingCycle } from '@/lib/telegram/subscription';
import type { PaymentMethodOffer, PaymentMethodOption } from '@/lib/types/payment';
import { Plan } from '@/lib/types/profile';
import type { StarsProduct } from '@/lib/types/telegram';
import { accessLevelPlan } from '@/lib/utils/profile';

// The periods a plan is named by; a price of another period is not listed.
export type PeriodMonths = 1 | 12;
const PERIODS: readonly number[] = [1, 12];
const PLAN_ORDER = [Plan.Basic, Plan.Premium];

/** A plan a payment method sells: a row of the plan list, and what the pay button buys. */
export type PlanOffer = {
  productId: string;
  plan: Plan.Basic | Plan.Premium;
  periodMonths: PeriodMonths;
  amount: number;
  currency: string;
};

/** A way to pay with the plans it sells: Telegram Stars, or a method of the catalogue. */
export type PaymentOption =
  | { kind: 'stars'; key: string; offers: PlanOffer[] }
  | { kind: 'external'; key: string; method: PaymentMethodOption; offers: PlanOffer[] };

const byPlanThenPeriod = (a: PlanOffer, b: PlanOffer) =>
  PLAN_ORDER.indexOf(a.plan) - PLAN_ORDER.indexOf(b.plan) || a.periodMonths - b.periodMonths;

function starsOffer(product: StarsProduct): PlanOffer {
  return {
    productId: product.product_id,
    plan: accessLevelPlan(product.access_level),
    periodMonths: billingCycle(product.period_days) === 'yearly' ? 12 : 1,
    amount: product.price_stars,
    currency: product.currency,
  };
}

function methodOffers(method: PaymentMethodOffer): PlanOffer[] {
  return method.prices
    .filter((price) => PERIODS.includes(price.period_months))
    .map((price) => ({
      productId: price.product_id,
      plan: accessLevelPlan(price.access_level),
      periodMonths: price.period_months as PeriodMonths,
      amount: price.price,
      currency: price.currency,
    }));
}

/** Stars first when the bot sells a Stars plan, then each method of the catalogue; a way with no plans is left out. */
export function paymentOptions(starsProducts: StarsProduct[], methods: PaymentMethodOption[]): PaymentOption[] {
  const stars: PaymentOption = { kind: 'stars', key: 'stars', offers: starsProducts.map(starsOffer) };
  const external = methods.map(
    (method): PaymentOption => ({
      kind: 'external',
      key: `method:${method.method_id}`,
      method,
      offers: methodOffers(method),
    }),
  );
  return [stars, ...external]
    .map((option) => ({ ...option, offers: [...option.offers].sort(byPlanThenPeriod) }))
    .filter((option) => option.offers.length > 0);
}

/** The cheapest offer, monthly ones first: the plan chosen when a payment option is picked. */
export function defaultOffer(offers: PlanOffer[]): PlanOffer | undefined {
  const cheapest = (list: PlanOffer[]) =>
    list.reduce<PlanOffer | undefined>((min, o) => (!min || o.amount < min.amount ? o : min), undefined);
  return cheapest(offers.filter((o) => o.periodMonths === 1)) ?? cheapest(offers);
}

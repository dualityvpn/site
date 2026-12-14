import Stripe from 'stripe';
import { StripeProduct } from '@/lib/api/stripe';
import { serverEnv } from '@/lib/config/env.server';

let stripe: Stripe | null = null;

function getStripe(): Stripe {
  if (!stripe) {
    const apiKey = serverEnv.STRIPE_SECRET_KEY;
    if (!apiKey) {
      throw new Error('STRIPE_SECRET_KEY is not configured');
    }
    stripe = new Stripe(apiKey, {});
  }
  return stripe;
}

export type PricesPerPeriod = {
  month?: Stripe.Product & { default_price: Stripe.Price };
  year?: Stripe.Product & { default_price: Stripe.Price };
};

export type NormalizedPlans = Record<'basic' | 'premium', PricesPerPeriod>;

export function normalizeStripeProducts(products: StripeProduct[]): NormalizedPlans {
  const out: NormalizedPlans = { basic: {}, premium: {} };

  for (const product of products) {
    const price = product.default_price as Stripe.Price | null;
    if (!price) continue;

    const planType = product.metadata?.planType || (price.metadata && price.metadata.planType) || 'unknown';

    if (!planType || !['basic', 'premium'].includes(planType)) {
      console.warn(`Invalid plan type "${planType}" for product "${product.name}"`);
      continue;
    }

    const validPlanType = planType as 'basic' | 'premium';

    const period =
      product.metadata?.period ||
      (price.recurring && price.recurring.interval) || // "month" | "year"
      (price.metadata && price.metadata.period) ||
      'month';

    const typedProduct = {
      ...product,
      default_price: price,
    } as Stripe.Product & { default_price: Stripe.Price };

    if (period === 'month') {
      out[validPlanType].month = typedProduct;
    } else if (period === 'year' || period === 'annual') {
      out[validPlanType].year = typedProduct;
    }
  }

  return out;
}

export { stripe, getStripe };

import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { getStripe } from '@/lib/utils/stripe';
import { logFailure } from '@/lib/utils/log';

const PLAN_TYPES = ['basic', 'premium'];

// The Stripe account also holds products of other apps. Stripe returns ten products per page,
// newest first, so the VPN plans are read from every page and picked by their plan type.
function isPlan(product: Stripe.Product): boolean {
  const price = product.default_price as Stripe.Price | null;
  const planType = product.metadata?.planType || price?.metadata?.planType;
  return !!planType && PLAN_TYPES.includes(planType);
}

export async function GET() {
  try {
    const stripeClient = getStripe();
    const products = await stripeClient.products
      .list({
        active: true,
        limit: 100,
        expand: ['data.default_price'],
      })
      .autoPagingToArray({ limit: 1000 });

    return NextResponse.json(products.filter(isPlan));
  } catch (error) {
    logFailure('products', error);
    return NextResponse.json({ error: 'Unable to fetch products' }, { status: 500 });
  }
}

export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { getStripe } from '@/lib/utils/stripe';
import { SITE_URL } from '@/lib/config/config';
import { currentProfile } from '@/lib/utils/backend-proxy';
import { currentWebDiscount } from '@/lib/checkout/discount';
import { subscriptionSessionParams } from '@/lib/checkout/session';
import { logFailure } from '@/lib/utils/log';

export async function POST(req: Request) {
  try {
    // The buyer is the signed-in user: the account id and the e-mail come from the profile,
    // never from the request, so a session cannot be made in another account's name.
    const profile = await currentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    const stripeClient = getStripe();
    const { priceId, mode = 'subscription' } = await req.json();

    // Validate required priceId
    if (!priceId || typeof priceId !== 'string') {
      return NextResponse.json({ error: 'priceId is required' }, { status: 400 });
    }

    // Only subscriptions are sold; one-time data packs ('payment' mode) are no longer offered.
    if (mode !== 'subscription') {
      return NextResponse.json({ error: 'Invalid mode. Must be "subscription"' }, { status: 400 });
    }

    // The follower discount is user-api's answer for this account, read here on the server; the
    // request has no say in it. Without an answer nothing is sold at a guessed price.
    const discount = await currentWebDiscount().catch((e: unknown) => {
      logFailure('checkout discount', e);
      return undefined;
    });
    if (discount === undefined) {
      return NextResponse.json({ error: 'Checkout is unavailable, please try again' }, { status: 502 });
    }

    const session = await stripeClient.checkout.sessions.create(
      subscriptionSessionParams({
        priceId,
        buyer: { userId: profile.user_id, email: profile.email || null },
        discount,
        siteUrl: SITE_URL,
      }),
    );

    return NextResponse.json({ url: session.url }, { status: 200 });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Failed to create session';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

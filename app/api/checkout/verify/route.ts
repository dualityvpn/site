import { getStripe } from '@/lib/utils/stripe';
import { NextResponse } from 'next/server';
import { currentProfile } from '@/lib/utils/backend-proxy';

// Says whether a Checkout session is paid. Only to the signed-in user who made it, and nothing
// about the customer: the success page needs the answer, not the Stripe objects.
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get('session_id');
  if (!sessionId) {
    return NextResponse.json({ error: 'Missing session_id' }, { status: 400 });
  }

  const profile = await currentProfile();
  if (!profile) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.client_reference_id !== profile.user_id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  if (session.payment_status !== 'paid') {
    return NextResponse.json({ ok: false, status: session.payment_status });
  }

  return NextResponse.json({ ok: true });
}

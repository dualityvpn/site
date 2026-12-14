export const runtime = 'nodejs';

import { proxyWithAccessToken } from '@/lib/utils/backend-proxy';

/** Plan, expiry, usage and the subscription URLs for third-party VPN clients. */
export async function GET() {
  return proxyWithAccessToken('/profile/subscription');
}

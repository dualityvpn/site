export const runtime = 'nodejs';

import { proxyWithAccessToken } from '@/lib/utils/backend-proxy';

/** New subscription URL; the old one and the credentials it handed out stop working. */
export async function POST() {
  return proxyWithAccessToken('/profile/subscription/rotate', { method: 'POST' });
}

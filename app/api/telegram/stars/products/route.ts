export const runtime = 'nodejs';

import { proxyWithAccessToken } from '@/lib/utils/backend-proxy';

/** Plans sold for Telegram Stars, with their Stars prices (user-api, from duality-config). */
export async function GET() {
  return proxyWithAccessToken('/telegram/stars/products');
}

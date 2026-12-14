export const runtime = 'nodejs';

import { proxyWithAccessToken } from '@/lib/utils/backend-proxy';

export async function GET() {
  return proxyWithAccessToken('/profile/limits');
}

import { NextResponse } from 'next/server';
import { serverEnv } from '@/lib/config/env.server';

// Read from the environment on each request, not when the site is built.
export const dynamic = 'force-dynamic';

/**
 * The IndexNow key file. Search engines that take IndexNow (Bing, Yandex, Seznam, Naver) fetch it
 * to check that a submission of this site's URLs comes from its owner; .github/scripts/indexnow.mjs names
 * it as keyLocation. 404 until INDEXNOW_KEY is configured.
 */
export async function GET() {
  const key = serverEnv.INDEXNOW_KEY;
  if (!key) {
    return new NextResponse(null, { status: 404 });
  }
  return new NextResponse(key, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

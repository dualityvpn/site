import { NextResponse } from 'next/server';
import { serverEnv } from '@/lib/config/env.server';

// Read from the environment on each request, not when the site is built.
export const dynamic = 'force-dynamic';

/**
 * Universal Links and shared web credentials for the iOS app. Apple fetches this path
 * over HTTPS and expects JSON without a redirect; a route serves it as well as a static
 * file does. 404 until APPLE_APP_ID is configured.
 */
export async function GET() {
  const appId = serverEnv.APPLE_APP_ID;
  if (!appId) {
    return new NextResponse(null, { status: 404 });
  }

  return NextResponse.json({
    applinks: {
      apps: [],
      details: [{ appID: appId, paths: ['/*'] }],
    },
    webcredentials: {
      apps: [appId],
    },
  });
}

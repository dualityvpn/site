import { NextResponse } from 'next/server';
import { ANDROID_PACKAGE } from '@/lib/config/config';
import { serverEnv } from '@/lib/config/env.server';

// Read from the environment on each request, not when the site is built.
export const dynamic = 'force-dynamic';

/** Android App Links: which app may open this site's URLs. 404 until both values are configured. */
export async function GET() {
  const fingerprints = serverEnv.ANDROID_CERT_SHA256;
  if (!ANDROID_PACKAGE || !fingerprints) {
    return new NextResponse(null, { status: 404 });
  }

  const data = [
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: ANDROID_PACKAGE,
        sha256_cert_fingerprints: fingerprints,
      },
    },
  ];

  return NextResponse.json(data, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

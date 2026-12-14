import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

function pickIp(req: NextRequest): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  const real = req.headers.get('x-real-ip');
  if (real) return real;
  const cf = req.headers.get('cf-connecting-ip');
  if (cf) return cf;
  return 'unknown';
}

export function GET(req: NextRequest) {
  const ip = pickIp(req);
  const country =
    req.headers.get('cf-ipcountry') ||
    req.headers.get('x-vercel-ip-country') ||
    null;
  const region =
    req.headers.get('x-vercel-ip-country-region') ||
    req.headers.get('cf-region') ||
    null;
  const city =
    req.headers.get('x-vercel-ip-city') ||
    req.headers.get('cf-ipcity') ||
    null;
  const userAgent = req.headers.get('user-agent') || null;
  const acceptLanguage = req.headers.get('accept-language') || null;

  return NextResponse.json(
    {
      ip,
      country,
      region,
      city,
      userAgent,
      acceptLanguage,
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}

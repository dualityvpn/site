import { NextRequest, NextResponse } from 'next/server';
import { readClientIp, readEdgeLocation } from '@/lib/utils/client-ip';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export function GET(req: NextRequest) {
  return NextResponse.json(
    {
      ip: readClientIp(req.headers) ?? 'unknown',
      ...readEdgeLocation(req.headers),
      userAgent: req.headers.get('user-agent') || null,
      acceptLanguage: req.headers.get('accept-language') || null,
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  );
}

import { NextResponse } from 'next/server';
import { API_BASE_URL } from '@/lib/config/env.server';
import { extractTokens, setAuthCookies } from '@/lib/utils/auth';

// client sends JSON matching your SignUpPayload
export async function POST(req: Request) {
  const payload = await req.json();

  const upstream = await fetch(`${API_BASE_URL}/auth/signUp`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    cache: 'no-store',
  });

  const json = await upstream.json();

  if (!upstream.ok) {
    return NextResponse.json(json, { status: upstream.status });
  }

  // Some sign-ups require challenge. If tokens are present, set cookies
  const tokens = extractTokens(json);
  const response = NextResponse.json(json, { status: upstream.status });

  if (tokens.access || tokens.refresh) {
    setAuthCookies(response, tokens);
  }

  return response;
}

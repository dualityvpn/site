import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { API_BASE_URL } from '@/lib/config/env.server';
import { logFailure } from '@/lib/utils/log';
import type { GetProfileResponse, GetProfileResponseItem } from '@/lib/types/profile';

// The profile of the signed-in user, read from user-api with the access_token cookie.
// null when there is no cookie or user-api does not accept it.
export async function currentProfile(): Promise<GetProfileResponseItem | null> {
  const token = (await cookies()).get('access_token')?.value;
  if (!token) {
    return null;
  }

  const upstream = await fetch(`${API_BASE_URL}/profile`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!upstream.ok) {
    return null;
  }

  const body = (await upstream.json()) as GetProfileResponse;
  const profile = Array.isArray(body.data) ? body.data[0] : body.data;
  return profile ?? null;
}

// Forwards a request to user-api with the access_token cookie; status and JSON body come back unchanged.
export async function proxyWithAccessToken(
  path: string,
  init: { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: unknown } = {},
): Promise<NextResponse> {
  const token = (await cookies()).get('access_token')?.value;
  if (!token) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  try {
    const upstream = await fetch(`${API_BASE_URL}${path}`, {
      method: init.method ?? 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init.body !== undefined ? { 'content-type': 'application/json' } : {}),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      cache: 'no-store',
    });

    // 204 No Content (e.g. DELETE /profile) has no body to pass on.
    if (upstream.status === 204) {
      return NextResponse.json({ meta: null, data: null }, { headers: { 'cache-control': 'no-store' } });
    }

    const contentType = upstream.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      console.error(`[proxy ${path}] non-JSON response, status`, upstream.status);
      return NextResponse.json({ error: 'upstream unavailable' }, { status: 502 });
    }

    const json = await upstream.json();
    return NextResponse.json(json, { status: upstream.status, headers: { 'cache-control': 'no-store' } });
  } catch (e) {
    logFailure(`proxy ${path}`, e);
    return NextResponse.json({ error: 'proxy failed' }, { status: 502 });
  }
}

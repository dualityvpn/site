import { NextResponse } from 'next/server';
import { QueryClient } from '@tanstack/react-query';
import { getProfile } from '@/lib/api/profile';
import { apiErrorDetail } from '@/lib/utils/api';

/**
 * Auth cookie configuration shared across all auth routes
 */
export const AUTH_COOKIE_CONFIG = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
} as const;

/**
 * Token expiration times
 */
export const TOKEN_MAX_AGE = {
  access: 60 * 60 * 2, // 2 hours
  refresh: 60 * 60 * 24 * 30, // 30 days
} as const;

/**
 * Cookie attributes for a session that lives inside an iframe: Telegram Web
 * (web.telegram.org) shows a Mini App in one, where a SameSite=Lax cookie is
 * never sent. Partitioned (CHIPS) keeps the cookie to that one embedding site,
 * so it is not a general third-party cookie. Browsers require Secure for
 * SameSite=None, so outside production (plain http) the normal config is used.
 */
const EMBEDDED_COOKIE_CONFIG =
  process.env.NODE_ENV === 'production'
    ? ({ ...AUTH_COOKIE_CONFIG, sameSite: 'none' as const, secure: true, partitioned: true } as const)
    : AUTH_COOKIE_CONFIG;

/**
 * Set authentication cookies on a NextResponse.
 * `embedded`: the session of the Telegram Mini App (see EMBEDDED_COOKIE_CONFIG).
 */
export function setAuthCookies(
  res: NextResponse,
  tokens: { access?: string; refresh?: string },
  { embedded = false }: { embedded?: boolean } = {},
): void {
  const config = embedded ? EMBEDDED_COOKIE_CONFIG : AUTH_COOKIE_CONFIG;
  if (tokens.access) {
    res.cookies.set('access_token', tokens.access, {
      ...config,
      maxAge: TOKEN_MAX_AGE.access,
    });
  }
  if (tokens.refresh) {
    res.cookies.set('refresh_token', tokens.refresh, {
      ...config,
      maxAge: TOKEN_MAX_AGE.refresh,
    });
  }
}

/**
 * Extract access and refresh tokens from API response
 */
export function extractTokens(json: unknown): { access?: string; refresh?: string } {
  const data = Array.isArray((json as { data?: unknown })?.data)
    ? (json as { data: unknown[] }).data[0]
    : ((json as { data?: unknown })?.data ?? json);
  return {
    access: (data as { access_token?: string })?.access_token,
    refresh: (data as { refresh_token?: string })?.refresh_token,
  };
}

/**
 * Extract error message from various error formats
 */
export function extractErrorMessage(e: unknown, fallback = 'Request failed'): string {
  const detail = apiErrorDetail(e);
  if (detail) {
    return detail;
  }
  if (typeof e === 'object' && e !== null) {
    if ('error' in e && typeof (e as { error?: string }).error === 'string') {
      return (e as { error: string }).error;
    }
    if ('message' in e && typeof (e as { message?: string }).message === 'string') {
      return (e as { message: string }).message;
    }
  }
  return fallback;
}

/**
 * Handle post-authentication success: invalidate session and prefetch profile
 */
export async function handleAuthSuccess(qc: QueryClient): Promise<void> {
  qc.invalidateQueries({ queryKey: ['session'] });
  await qc.prefetchQuery({ queryKey: ['profile'], queryFn: getProfile });
}

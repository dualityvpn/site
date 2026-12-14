import { ApiEnvelope } from '@/lib/types/api';
import {
  ChangeEmailPayload,
  ChangeEmailResponse,
  ChangePasswordPayload,
  ChangePasswordResponse,
  GetProfileLimits,
  GetProfileResponseItem,
} from '@/lib/types/profile';
import { apiErrorDetail, json } from '../utils/api';

export type SessionResponse = { authenticated: boolean };
export type SignOutResponse = { ok: true };
export type DeleteAccountResponse = { success: boolean };

/** Raw envelope (if you need meta, etc.) */
export async function getProfileEnvelope(): Promise<ApiEnvelope<GetProfileResponseItem>> {
  const res = await fetch('/api/profile', { cache: 'no-store' });
  return json<ApiEnvelope<GetProfileResponseItem>>(res);
}

/** Convenience: returns a single profile item or null (unwraps array/object/null) */
export async function getProfile(): Promise<GetProfileResponseItem | null> {
  const env = await getProfileEnvelope();
  const d = Array.isArray(env.data) ? (env.data[0] ?? null) : (env.data ?? null);
  return d;
}

export async function getSession(): Promise<SessionResponse> {
  const res = await fetch('/api/auth/me', { cache: 'no-store' });
  return json<SessionResponse>(res);
}

export async function signOutApi(): Promise<SignOutResponse> {
  const res = await fetch('/api/auth/logout', { method: 'POST' });
  return json<SignOutResponse>(res);
}

export async function getProfileLimits(): Promise<GetProfileLimits | null> {
  const res = await fetch('/api/profile/limits', { cache: 'no-store' });
  const envelope = await json<ApiEnvelope<GetProfileLimits>>(res);
  return envelope.data;
}

export async function changePassword(payload: ChangePasswordPayload): Promise<ChangePasswordResponse> {
  const res = await fetch('/api/profile/password', {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      current_password: payload.current_password,
      new_password: payload.new_password,
      confirm_password: payload.confirm_password,
    }),
  });

  if (res.ok) {
    return json<ChangePasswordResponse>(res);
  } else {
    const json = await res.json();
    throw new Error(apiErrorDetail(json) || json.error || 'Failed to change password');
  }
}

export async function changeEmail(payload: ChangeEmailPayload): Promise<ChangeEmailResponse> {
  const res = await fetch('/api/profile/email', {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      email: payload.email,
    }),
  });

  if (res.ok) {
    return json<ChangeEmailResponse>(res);
  } else {
    const json = await res.json();
    throw new Error(apiErrorDetail(json) || json.error || 'Failed to change email');
  }
}

export async function deleteAccount(): Promise<DeleteAccountResponse> {
  const res = await fetch('/api/profile/delete', {
    method: 'DELETE',
    headers: { 'content-type': 'application/json' },
  });

  if (res.ok) {
    return json<DeleteAccountResponse>(res);
  } else {
    const json = await res.json();
    throw new Error(apiErrorDetail(json) || json.error || 'Failed to delete account');
  }
}

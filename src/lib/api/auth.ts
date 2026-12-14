import {
  SignUpPayload,
  SignUpResponse,
  SignInPayload,
  LoginResponse,
  MagicLinkVerifyPayload,
  MagicLinkVerifyResponse,
  RestorePasswordResponse,
  RestorePasswordPayload,
  FirebaseAuthPayload,
  FirebaseAuthResponse,
} from '@/lib/types/auth';
import { json } from '../utils/api';

export async function signUpApi(payload: SignUpPayload): Promise<SignUpResponse> {
  const res = await fetch('/api/auth/sign-up', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    cache: 'no-store',
  });
  return json<SignUpResponse>(res);
}

export async function signInApi(payload: SignInPayload): Promise<LoginResponse> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    cache: 'no-store',
  });
  return json<LoginResponse>(res);
}

export async function verifyMagicLinkApi(payload: MagicLinkVerifyPayload): Promise<MagicLinkVerifyResponse> {
  const res = await fetch(`/api/auth/verify?code=${encodeURIComponent(payload.code)}`, {
    method: 'GET',
    cache: 'no-store',
  });
  return json<MagicLinkVerifyResponse>(res);
}

export async function restorePasswordApi(payload: RestorePasswordPayload): Promise<RestorePasswordResponse> {
  const res = await fetch('/api/auth/restore', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    cache: 'no-store',
  });
  return json<RestorePasswordResponse>(res);
}

export async function firebaseAuthApi(payload: FirebaseAuthPayload): Promise<FirebaseAuthResponse> {
  const res = await fetch('/api/auth/firebase', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    cache: 'no-store',
  });
  return json<FirebaseAuthResponse>(res);
}

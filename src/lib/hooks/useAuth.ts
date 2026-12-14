'use client';

import { useMutation } from '@tanstack/react-query';
import { restorePasswordApi, signInApi, signUpApi, verifyMagicLinkApi, firebaseAuthApi } from '@/lib/api/auth';
import type {
  SignInPayload,
  LoginResponse,
  SignUpPayload,
  SignUpResponse,
  MagicLinkVerifyPayload,
  MagicLinkVerifyResponse,
  RestorePasswordResponse,
  RestorePasswordPayload,
  FirebaseAuthPayload,
  FirebaseAuthResponse,
} from '@/lib/types/auth';

export type ApiError = { error?: string; message?: string } | string;

export function useSignIn() {
  return useMutation<LoginResponse, ApiError, SignInPayload>({
    mutationFn: signInApi,
  });
}

export function useSignUp() {
  return useMutation<SignUpResponse, ApiError, SignUpPayload>({
    mutationFn: signUpApi,
  });
}

export function useMagicLinkVerify() {
  return useMutation<MagicLinkVerifyResponse, ApiError, MagicLinkVerifyPayload>({
    mutationFn: verifyMagicLinkApi,
  });
}

export function useRestorePassword() {
  return useMutation<RestorePasswordResponse, ApiError, RestorePasswordPayload>({
    mutationFn: restorePasswordApi,
  });
}

export function useFirebaseAuth() {
  return useMutation<FirebaseAuthResponse, ApiError, FirebaseAuthPayload>({
    mutationFn: firebaseAuthApi,
  });
}

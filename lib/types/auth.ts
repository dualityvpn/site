import { z } from 'zod';

export interface UserDevice {
  device_id: string;
  platform: 'apple' | 'google';
}

// Sign-up payload
export interface SignUpPayload {
  email: string;
  password: string;
  is_accepted_privacy_policy: boolean;
  is_accepted_tos: boolean;
  first_name?: string | null;
  last_name?: string | null;
  device?: UserDevice | null;
}

// Sign-up response
export interface SignUpResponseItem {
  require_challenge: boolean;
  access_token: string | null;
  refresh_token: string | null;
}

export interface SignUpResponse {
  meta: object | null;
  data: SignUpResponseItem | SignUpResponseItem[] | null;
}

// Sign-in payload
export interface SignInPayload {
  username: string;
  password: string;
  scope?: string;
  client_id?: string | null;
  client_secret?: string | null;
}

// Sign-in response
export interface LoginResponseItem {
  access_token: string;
  token_type: string;
  refresh_token: string;
}

export interface LoginResponse {
  meta: object | null;
  data: LoginResponseItem | LoginResponseItem[] | null;
}

// Magic link verification
export interface MagicLinkVerifyPayload {
  code: string;
}

export type MagicLinkVerifyResponse = LoginResponse;

// Form fields shared by the auth forms
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_BYTES = 72;

function utf8ByteLength(value: string): number {
  return new TextEncoder().encode(value).length;
}

// The messages of newPasswordSchema are keys of the PasswordRules namespace in i18n/messages.json,
// those of the other fields keys of FieldErrors.
export const newPasswordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, 'tooShort')
  .refine((password) => utf8ByteLength(password) <= PASSWORD_MAX_BYTES, 'tooLong');

export const currentPasswordSchema = z.string().min(1, 'enterPassword');

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email('invalidEmail'));

export const loginEmailSchema = z.string().trim().toLowerCase().min(1, 'enterEmail');

// Password restore payload
export const restorePasswordSchema = z.object({
  email: z.email('Please enter a valid email address'),
});

export type RestorePasswordPayload = z.infer<typeof restorePasswordSchema>;

export interface RestorePasswordResponse {
  meta: object | null;
  data: object | null;
}

// Firebase social auth payload
export interface FirebaseAuthPayload {
  id_token: string;
  fingerprint: string;
}

export type FirebaseAuthResponse = LoginResponse;

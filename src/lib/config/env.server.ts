import { z } from 'zod';
import { optional, parseEnv } from './env';

// The server environment: variables read when a request is handled, never compiled into
// the bundle and never sent to the browser (in a client bundle every value here is
// undefined). Import this module from route handlers, server actions and server helpers.
//
// Nothing is required here, so the site builds and starts without any of them; the
// feature that needs a missing value answers with an error or a 404. The deploy workflow
// is what insists on the production set.

const SHA256_FINGERPRINT = /^[0-9A-F]{2}(:[0-9A-F]{2}){31}$/;

const serverSchema = z.object({
  // Existing values keep the loose check they always had (any non-empty string).
  API_BASE_URL: optional(z.string()),
  NEXT_PUBLIC_API_BASE_URL: optional(z.string()),
  STRIPE_SECRET_KEY: optional(z.string()),
  SUPPORT_CONTACT_WEBHOOK: optional(z.string()),
  // SHA-256 fingerprints of the Android signing certificates, comma-separated.
  ANDROID_CERT_SHA256: optional(
    z
      .string()
      .transform((list) => list.split(',').map((item) => item.trim().toUpperCase()))
      .pipe(z.array(z.string().regex(SHA256_FINGERPRINT)).min(1)),
  ),
  // Apple's appID: the team id, a dot, the bundle id.
  APPLE_APP_ID: optional(z.string().regex(/^[A-Z0-9]{10}\.[A-Za-z0-9.-]+$/)),
  // The IndexNow key: 8 to 128 letters, digits and dashes, served at /indexnow.txt.
  INDEXNOW_KEY: optional(z.string().regex(/^[A-Za-z0-9-]{8,128}$/)),
});

export const serverEnv = parseEnv(serverSchema, {
  API_BASE_URL: process.env.API_BASE_URL,
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
  SUPPORT_CONTACT_WEBHOOK: process.env.SUPPORT_CONTACT_WEBHOOK,
  ANDROID_CERT_SHA256: process.env.ANDROID_CERT_SHA256,
  APPLE_APP_ID: process.env.APPLE_APP_ID,
  INDEXNOW_KEY: process.env.INDEXNOW_KEY,
});

/** Base URL of the user API, version prefix included; empty when not configured. */
export const API_BASE_URL = serverEnv.API_BASE_URL ?? serverEnv.NEXT_PUBLIC_API_BASE_URL ?? '';

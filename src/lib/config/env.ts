import { z } from 'zod';

// The public environment: every NEXT_PUBLIC_* variable the site reads, validated once.
//
// Next.js compiles these values into the bundle, so they are fixed when `next build`
// runs (the Dockerfile receives each one as a build argument). All of them are optional:
// a feature whose value is missing is not rendered.
//
// Server-only variables live in ./env.server.ts. The one read kept elsewhere is
// NEXT_PUBLIC_TELEGRAM_DEV_MOCK (lib/telegram/dev-mock-loader.ts), which has to sit next
// to its import() so that production builds drop the mock.

/** A blank value means "not set": `.env` files and CI write `NAME=` for a missing one. */
const blankToUndefined = (value: unknown) => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
};

export const optional = <T extends z.ZodType>(schema: T) => z.preprocess(blankToUndefined, schema.optional());

export const httpUrl = () => z.url({ protocol: /^https?$/ });

/** Parse an environment object; a malformed value stops the process, named but not printed. */
export function parseEnv<T extends z.ZodType>(schema: T, raw: Record<string, string | undefined>): z.infer<T> {
  const result = schema.safeParse(raw);
  if (!result.success) {
    const problems = result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
    throw new Error(`Invalid environment: ${problems.join('; ')}`);
  }
  return result.data;
}

const publicSchema = z.object({
  NEXT_PUBLIC_SITE_URL: optional(httpUrl()),
  NEXT_PUBLIC_GTM_ID: optional(z.string().regex(/^GTM-[A-Z0-9]+$/)),
  NEXT_PUBLIC_APP_STORE_ID: optional(z.string().regex(/^\d+$/)),
  NEXT_PUBLIC_ANDROID_PACKAGE: optional(z.string().regex(/^[A-Za-z][\w]*(\.[A-Za-z][\w]*)+$/)),
  NEXT_PUBLIC_IOS_DOWNLOAD_URL: optional(httpUrl()),
  NEXT_PUBLIC_APP_ONELINK_URL: optional(httpUrl()),
  NEXT_PUBLIC_ANDROID_APK_URL: optional(httpUrl()),
  NEXT_PUBLIC_WINDOWS_ZIP_URL: optional(httpUrl()),
  NEXT_PUBLIC_SIDEQUEST_URL: optional(httpUrl()),
  NEXT_PUBLIC_TELEGRAM_BOT_URL: optional(httpUrl()),
  NEXT_PUBLIC_DNS_LEAK_API_URL: optional(httpUrl()),
  NEXT_PUBLIC_SUPPORT_EMAIL: optional(z.email()),
  NEXT_PUBLIC_APP_DEVELOPER: optional(z.string()),
  NEXT_PUBLIC_FIREBASE_API_KEY: optional(z.string()),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: optional(z.string()),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: optional(z.string()),
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: optional(z.string()),
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: optional(z.string()),
  NEXT_PUBLIC_FIREBASE_APP_ID: optional(z.string()),
});

// Each variable is written out in full: Next.js replaces `process.env.NEXT_PUBLIC_X`
// only where the name appears literally.
export const publicEnv = parseEnv(publicSchema, {
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_GTM_ID: process.env.NEXT_PUBLIC_GTM_ID,
  NEXT_PUBLIC_APP_STORE_ID: process.env.NEXT_PUBLIC_APP_STORE_ID,
  NEXT_PUBLIC_ANDROID_PACKAGE: process.env.NEXT_PUBLIC_ANDROID_PACKAGE,
  NEXT_PUBLIC_IOS_DOWNLOAD_URL: process.env.NEXT_PUBLIC_IOS_DOWNLOAD_URL,
  NEXT_PUBLIC_APP_ONELINK_URL: process.env.NEXT_PUBLIC_APP_ONELINK_URL,
  NEXT_PUBLIC_ANDROID_APK_URL: process.env.NEXT_PUBLIC_ANDROID_APK_URL,
  NEXT_PUBLIC_WINDOWS_ZIP_URL: process.env.NEXT_PUBLIC_WINDOWS_ZIP_URL,
  NEXT_PUBLIC_SIDEQUEST_URL: process.env.NEXT_PUBLIC_SIDEQUEST_URL,
  NEXT_PUBLIC_TELEGRAM_BOT_URL: process.env.NEXT_PUBLIC_TELEGRAM_BOT_URL,
  NEXT_PUBLIC_DNS_LEAK_API_URL: process.env.NEXT_PUBLIC_DNS_LEAK_API_URL,
  NEXT_PUBLIC_SUPPORT_EMAIL: process.env.NEXT_PUBLIC_SUPPORT_EMAIL,
  NEXT_PUBLIC_APP_DEVELOPER: process.env.NEXT_PUBLIC_APP_DEVELOPER,
  NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
});

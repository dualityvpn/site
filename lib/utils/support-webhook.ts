import type { FormContext, FormName, FormValuesByName } from '@/lib/types/integrations';
import { labelledFields } from '@/lib/utils/form-fields';
import { serverEnv } from '@/lib/config/env.server';

// Full URL of the support intake, secret path included. Server-only: never expose it with a
// NEXT_PUBLIC_ prefix, never log it.
const SUPPORT_WEBHOOK = serverEnv.SUPPORT_CONTACT_WEBHOOK;

// Limits enforced by the intake; anything longer is rejected there as a whole.
const MAX = { name: 100, email: 254, message: 4000, context: 300, locale: 10 } as const;

type IntakeFields = { name: string; email: string; message: string };

// What the intake receives for each form: a name, a reply address and a message. The contact
// form maps one to one. The abuse report puts its other fields, labelled, before its message.
const toIntake: { [N in FormName]: (values: FormValuesByName[N]) => IntakeFields } = {
  contact: (values) => ({ name: values.name, email: values.email, message: values.message }),
  abuse: (values) => {
    const details = labelledFields('abuse', values)
      .filter((field) => !['firstName', 'lastName', 'email', 'message'].includes(field.key))
      .map((field) => `${field.label}: ${field.value}`);
    return {
      name: `${values.firstName} ${values.lastName}`,
      email: values.email,
      message: [...details, '', values.message].join('\n'),
    };
  },
};

function clip(value: unknown, max: number): string {
  // Control characters (line breaks included) are refused by the intake outside `message`.
  const text = (value == null ? '' : String(value)).replace(/\p{Cc}/gu, ' ').trim();
  return text.length > max ? text.slice(0, max) : text;
}

function localeFromReferer(referer: string): string | undefined {
  try {
    const first = new URL(referer).pathname.split('/')[1] ?? '';
    return /^[a-z]{2}(-[A-Za-z]{2})?$/.test(first) ? first : undefined;
  } catch {
    return undefined;
  }
}

export function isSupportWebhookConfigured(): boolean {
  return Boolean(SUPPORT_WEBHOOK);
}

/**
 * Forward a form submission to the support desk, where it becomes a ticket. The contact form is
 * sent as it always was; any other form adds `form` with its name. Returns true only when the
 * intake accepted it. Never throws, never logs the URL or the submission.
 */
export async function sendToSupport<N extends FormName>(
  form: N,
  values: FormValuesByName[N],
  context: FormContext,
): Promise<boolean> {
  if (!SUPPORT_WEBHOOK) return false;

  const intake: (values: FormValuesByName[N]) => IntakeFields = toIntake[form];
  const fields = intake(values);
  const message = (fields.message == null ? '' : String(fields.message)).trim().slice(0, MAX.message);
  const body: Record<string, string> = {
    name: clip(fields.name, MAX.name),
    email: clip(fields.email, MAX.email),
    message,
  };
  if (!body.name || !body.email || !body.message) return false;
  if (form !== 'contact') body.form = form;

  const userAgent = clip(context.userAgent, MAX.context);
  const referer = clip(context.referer, MAX.context);
  const locale = localeFromReferer(context.referer);
  if (userAgent && userAgent !== 'n/a') body.user_agent = userAgent;
  if (referer && referer !== 'n/a') body.referer = referer;
  if (locale) body.locale = locale.slice(0, MAX.locale);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(SUPPORT_WEBHOOK, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      signal: controller.signal,
      // JSON.stringify keeps non-ASCII text as UTF-8, which the intake's size cap expects.
      body: JSON.stringify(body),
    });
    if (!res.ok) console.error(`[forms] support intake refused the ${form} form: HTTP`, res.status);
    return res.ok;
  } catch (err: unknown) {
    const aborted = err instanceof Error && err.name === 'AbortError';
    console.error(`[forms] support intake unreachable for the ${form} form:`, aborted ? 'timed out' : 'request failed');
    return false;
  } finally {
    clearTimeout(timer);
  }
}

import type { ApiError } from '@/lib/types/api';

/**
 * Parses a Response object as JSON and validates its success status.
 *
 * @template T - The expected type of the parsed JSON data.
 * @param res - The Response object to parse and validate.
 * @returns A promise that resolves to the parsed JSON data of type T.
 * @throws An `ApiError`: the parsed error body (when it is an object) with the
 *   HTTP status added as `statusCode`, or `{ error: 'Request failed', statusCode }`.
 */
export async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const data: unknown = await res.json().catch(() => null);
    const body = typeof data === 'object' && data ? data : { error: 'Request failed' };
    throw { ...body, statusCode: res.status } satisfies ApiError;
  }
  return (await res.json()) as T;
}

/** `errors[0].detail` of a user-api error body, if it has one. */
export function apiErrorDetail(body: unknown): string | undefined {
  const errors = (body as { errors?: unknown } | null)?.errors;
  if (!Array.isArray(errors)) return undefined;
  const detail = (errors[0] as { detail?: unknown } | undefined)?.detail;
  return typeof detail === 'string' ? detail : undefined;
}

/** `errors[0].code` of a user-api error body (an `ApplicationError` code such as 15008), if it has one. */
export function apiErrorCode(body: unknown): number | undefined {
  const errors = (body as { errors?: unknown } | null)?.errors;
  if (!Array.isArray(errors)) return undefined;
  const code = (errors[0] as { code?: unknown } | undefined)?.code;
  return typeof code === 'number' ? code : undefined;
}

/** HTTP status of an error thrown by `json()`, if it is one. */
export function apiErrorStatus(e: unknown): number | undefined {
  const status = (e as ApiError | null)?.statusCode;
  return typeof status === 'number' ? status : undefined;
}

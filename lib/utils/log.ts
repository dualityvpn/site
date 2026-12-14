// Server logs name what failed, never what it was about: no upstream address, token, e-mail
// address or request or response body. An error is reduced to its class and, for a network
// failure, its code (ECONNREFUSED, ETIMEDOUT, ...): a message or a cause can carry the
// upstream host, or a fragment of a body that was not valid JSON.

function describe(err: unknown): string {
  if (!(err instanceof Error)) return 'unknown error';
  const cause = err.cause;
  const code =
    cause && typeof cause === 'object' && 'code' in cause && typeof cause.code === 'string' ? cause.code : undefined;
  return code ? `${err.name} (${code})` : err.name;
}

/** Log that `scope` failed, with the kind of error and nothing of the request. */
export function logFailure(scope: string, err: unknown): void {
  console.error(`[${scope}] failed:`, describe(err));
}

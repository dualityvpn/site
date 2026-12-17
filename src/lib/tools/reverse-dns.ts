import { Resolver } from 'node:dns/promises';

// The longest a lookup may hold the part of the page that shows it (the rest is already sent).
const TIMEOUT_MS = 1500;

/**
 * The host names of an address's PTR record, through the server's resolver; empty when it has
 * none or the lookup fails or takes too long. Nothing is kept. Server only.
 */
export async function reverseDns(ip: string): Promise<string[]> {
  const resolver = new Resolver({ timeout: TIMEOUT_MS, tries: 1 });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<string[]>((resolve) => {
    timer = setTimeout(() => {
      resolver.cancel();
      resolve([]);
    }, TIMEOUT_MS);
  });
  try {
    return await Promise.race([resolver.reverse(ip).catch((): string[] => []), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

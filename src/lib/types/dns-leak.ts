import { z } from 'zod';

// The answers of the DNS leak test service (dualityvpn/node, cmd/dnsleak), checked where they enter the page.

/** A DNS name: letters, digits and hyphens in dot-separated labels. The page requests only such names. */
const hostname = z
  .string()
  .max(253)
  .regex(/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i);

/** POST /v1/tests: a new test and the names the browser looks up for it. */
export const createdDnsLeakTestSchema = z.object({
  id: z.string().regex(/^[0-9a-f]{16}$/),
  hosts: z.array(hostname).min(1).max(20),
});

export type CreatedDnsLeakTest = z.infer<typeof createdDnsLeakTestSchema>;

/** One recursive resolver that looked up the test's names; what the databases do not know is absent. */
export const dnsResolverSchema = z.object({
  ip: z.string(),
  country: z.string().length(2).optional(),
  asn: z.number().int().positive().optional(),
  organization: z.string().optional(),
});

export type DnsResolver = z.infer<typeof dnsResolverSchema>;

/** GET /v1/tests/{id}. */
export const dnsLeakTestResultSchema = z.object({
  resolvers: z.array(dnsResolverSchema),
});
